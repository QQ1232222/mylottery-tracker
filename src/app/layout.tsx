import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "運彩記帳",
  description: "個人運彩記帳工具",
  robots: { index: false, follow: false },
};

/** 手機瀏覽器的網址列也跟著變深色 */
export const viewport: Viewport = { themeColor: "#1c1815" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant-TW" className="dark h-full antialiased">
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
