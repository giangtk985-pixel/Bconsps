import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function loadWorker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker;
}

const runtimeEnv = {
  ASSETS: {
    fetch: async () => new Response("Not found", { status: 404 }),
  },
};

const runtimeContext = {
  waitUntil() {},
  passThroughOnException() {},
};

test("server-renders the Bcons Central Park landing page", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("https://bcons-central-park.example/", {
      headers: { accept: "text/html", host: "bcons-central-park.example" },
    }),
    runtimeEnv,
    runtimeContext,
  );

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html[^>]*lang="vi"/i);
  assert.match(html, /Bcons Central Park Biên Hòa \| Thông tin dự án 2026/i);
  assert.match(
    html,
    /<h1[^>]*id="hero-title"[^>]*>\s*Bcons Central Park\s*<span>Căn hộ mới tại Tam Hiệp, Biên Hòa\.<\/span>/i,
  );
  assert.match(html, /Nhận thông tin/);
  assert.match(html, /logo-bcons\.jpg/i);
  assert.match(html, /\/og\.png/);
  assert.match(html, /<link[^>]*rel="canonical"[^>]*href="https?:\/\/[^"]+\/?"/i);
  assert.match(html, /<script[^>]*type="application\/ld\+json"/i);
  assert.match(html, /"@type":"ApartmentComplex"/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|react-loading-skeleton/i);
});

test("serves crawlable robots directives and an absolute sitemap", async () => {
  const worker = await loadWorker();
  const robotsResponse = await worker.fetch(
    new Request("https://bcons-central-park.example/robots.txt"),
    runtimeEnv,
    runtimeContext,
  );

  assert.equal(robotsResponse.status, 200);
  assert.match(robotsResponse.headers.get("content-type") ?? "", /^text\/plain\b/i);

  const robots = await robotsResponse.text();
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Disallow: \/api\/$/m);
  assert.match(robots, /^Sitemap: https?:\/\/[^\s]+\/sitemap\.xml$/m);

  const sitemapResponse = await worker.fetch(
    new Request("https://bcons-central-park.example/sitemap.xml"),
    runtimeEnv,
    runtimeContext,
  );

  assert.equal(sitemapResponse.status, 200);
  assert.match(sitemapResponse.headers.get("content-type") ?? "", /^application\/xml\b/i);

  const sitemap = await sitemapResponse.text();
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(sitemap, /<loc>https?:\/\/[^<]+\/<\/loc>/);
  assert.equal((sitemap.match(/<url>/g) ?? []).length, 1);
  assert.doesNotMatch(sitemap, /#/);
});

test("rejects an invalid lead before contacting Supabase", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("https://bcons-central-park.example/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fullName: "A",
        phone: "123",
        interest: "price",
        consent: false,
        website: "",
      }),
    }),
    runtimeEnv,
    runtimeContext,
  );

  assert.equal(response.status, 422);
  const payload = await response.json();
  assert.equal(payload.success, false);
});

test("ships the project brand assets and removes starter preview files", async () => {
  await Promise.all([
    access(new URL("../public/og.png", import.meta.url)),
    access(new URL("../public/images/logo-bcons.jpg", import.meta.url)),
  ]);
  await assert.rejects(access(new URL("../app/_sites-preview/SkeletonPreview.tsx", import.meta.url)));

  const [page, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<LandingPage \/>/);
  assert.match(page, /application\/ld\+json/);
  assert.match(page, /ApartmentComplex/);
  assert.match(layout, /generateMetadata/);
  assert.match(layout, /Bcons Central Park Biên Hòa \| Thông tin dự án 2026/);
  assert.match(layout, /logo-bcons\.jpg/);
  assert.match(layout, /\/og\.png/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});
