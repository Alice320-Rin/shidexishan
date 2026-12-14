import type { Metadata, Viewport } from "next";
import { Noto_Serif_TC } from "next/font/google";
import "./globals.css";

/**
 * Use one Traditional-Chinese-complete family for both display and body.
 * (Calligraphy fonts like Ma Shan Zheng often lack 繁體 glyphs and fall back unevenly.)
 */
const serif = Noto_Serif_TC({
  weight: ["400", "500", "600", "700", "900"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "始得西山宴遊記｜課堂探索遊戲",
  description:
    "中國山水風格 RPG 課堂遊戲：西山地圖探索、五關搶答、職業解鎖，融合語文學習與生涯規劃。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e7f3ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${serif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-[family-name:var(--font-serif)]">
        {children}
      </body>
    </html>
  );
}
