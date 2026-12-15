import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./map-demo.css";
import "./mobile.css";
import "./lettering.css";
import { GlobalBgmPlayer } from "@/components/global-bgm-player";
import { PortfolioCursor } from "@/components/portfolio-cursor";

export const metadata: Metadata = {
  title: "Tianjiao Hao — Global Marketing · Brand · GTM",
  description: "Tianjiao Hao 的个人作品集。关于我、实习经历、我的作品、兴趣爱好与联系方式。",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The home opening sets its clip class on <html> before hydration to prevent a map flash.
    <html lang="zh-CN" suppressHydrationWarning={process.env.NODE_ENV === 'development'}>
      <head>
        <link rel="preload" href="/fonts/wenkai-light-map.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="stylesheet" href="/fonts/cormorant.css" />
      </head>
      <body>{children}<GlobalBgmPlayer /><PortfolioCursor /></body>
    </html>
  );
}
