import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || requestHeaders.get("host") || "localhost:3000";
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProtocol === "http" || host.startsWith("localhost") ? "http" : "https";
  let metadataBase: URL;
  try {
    metadataBase = new URL(`${protocol}://${host}`);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  return {
    metadataBase,
    title: {
      default: "Bcons Central Park | Tổ hợp nhà ở cao tầng tại Tam Hiệp",
      template: "%s | Bcons Central Park",
    },
    description:
      "Thông tin được đối chiếu về Bcons Central Park tại Tam Hiệp, Đồng Nai: vị trí, quy mô, tiện ích dự kiến, tiến độ và đăng ký nhận tư vấn.",
    keywords: [
      "Bcons Central Park",
      "Bcons Tam Hiệp",
      "căn hộ Tam Hiệp",
      "căn hộ Biên Hòa",
      "dự án Bcons Đồng Nai",
    ],
    robots: { index: true, follow: true },
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      locale: "vi_VN",
      siteName: "Bcons Central Park",
      title: "Bcons Central Park | Nhịp sống mới tại Tam Hiệp",
      description: "Khám phá tổ hợp nhà ở cao tầng gần 2,75 ha tại Tam Hiệp, Đồng Nai.",
      images: [{ url: "/og.png", width: 1731, height: 909, alt: "Bcons Central Park - Nhịp sống mới tại Tam Hiệp" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Bcons Central Park | Nhịp sống mới tại Tam Hiệp",
      description: "Thông tin dự án, vị trí, tiện ích dự kiến và các dấu mốc đã xác minh.",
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
