import LandingPage from "./components/LandingPage";
import { getSiteUrl } from "./site-url";

export default async function Home() {
  const siteUrl = await getSiteUrl();
  const origin = siteUrl.origin;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: "Bcons Central Park",
        alternateName: ["Bcons Tam Hiệp", "Bcons Phan Trung", "Bcons Biên Hòa"],
        inLanguage: "vi-VN",
      },
      {
        "@type": "WebPage",
        "@id": `${origin}/#webpage`,
        url: `${origin}/`,
        name: "Bcons Central Park Biên Hòa - Thông tin dự án 2026",
        description: "Thông tin vị trí, quy mô, tiện ích, pháp lý và tiến độ Bcons Central Park tại Tam Hiệp, Biên Hòa.",
        isPartOf: { "@id": `${origin}/#website` },
        about: { "@id": `${origin}/#project` },
        inLanguage: "vi-VN",
      },
      {
        "@type": "ApartmentComplex",
        "@id": `${origin}/#project`,
        name: "Bcons Central Park",
        alternateName: "Dự án Khu nhà ở phức hợp cao tầng phường Tam Hiệp",
        description: "Tổ hợp nhà ở cao tầng tại phường Tam Hiệp, Đồng Nai.",
        url: `${origin}/`,
        image: [`${origin}/images/bcons-central-park-hero.jpg`],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Đường Phan Trung",
          addressLocality: "Tam Hiệp",
          addressRegion: "Đồng Nai",
          addressCountry: "VN",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <LandingPage />
    </>
  );
}
