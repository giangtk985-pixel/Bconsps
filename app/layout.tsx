import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSiteUrl } from "./site-url";

export async function generateMetadata(): Promise<Metadata> {
  const metadataBase = await getSiteUrl();

  return {
    metadataBase,
    title: {
      default: "Bcons Central Park Biên Hòa | Thông tin dự án 2026",
      template: "%s | Bcons Central Park",
    },
    description:
      "Cập nhật Bcons Central Park tại Tam Hiệp, Biên Hòa: vị trí, quy mô, tiện ích, pháp lý, tiến độ và đăng ký nhận bảng giá khi công bố.",
    applicationName: "Bcons Central Park",
    category: "real estate",
    icons: { icon: [{ url: "/images/logo-bcons.jpg", type: "image/jpeg" }] },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      locale: "vi_VN",
      siteName: "Bcons Central Park",
      title: "Bcons Central Park Biên Hòa | Thông tin dự án 2026",
      description: "Vị trí, quy mô, tiện ích, pháp lý, tiến độ và đăng ký nhận bảng giá Bcons Central Park khi công bố.",
      images: [{ url: "/og.png", width: 1731, height: 909, alt: "Bcons Central Park tại Tam Hiệp, Biên Hòa" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Bcons Central Park Biên Hòa | Thông tin dự án 2026",
      description: "Cập nhật vị trí, tiện ích, pháp lý, tiến độ và bảng giá khi được công bố.",
      images: ["/og.png"],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#08291f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
