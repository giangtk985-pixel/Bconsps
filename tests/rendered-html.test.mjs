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
  assert.match(html, /Bcons Central Park \| Tổ hợp nhà ở cao tầng tại Tam Hiệp/i);
  assert.match(html, /Nhịp sống mới/);
  assert.match(html, /Nhận thông tin/);
  assert.match(html, /\/og\.png/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|react-loading-skeleton/i);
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

test("ships the project social card and removes starter preview files", async () => {
  await access(new URL("../public/og.png", import.meta.url));
  await assert.rejects(access(new URL("../app/_sites-preview/SkeletonPreview.tsx", import.meta.url)));

  const [page, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<LandingPage \/>/);
  assert.match(layout, /generateMetadata/);
  assert.match(layout, /\/og\.png/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});
