import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "封面工坊 - AI 封面生成器",
  description: "基于 Nano Banana Pro 的 YouTube 封面生成工具",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="h-screen overflow-hidden noise-bg">{children}</body>
    </html>
  );
}
