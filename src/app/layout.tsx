import type { Metadata } from "next";
import { TopUtilityBar } from "@/components/layout/TopUtilityBar";
import { MainNavbar } from "@/components/layout/MainNavbar";
import { AllianceFooter } from "@/components/layout/AllianceFooter";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "水月道場・希望之園（Haven of Hope）｜國際 NGO 聯盟與 AI 防詐平台",
    template: "%s｜水月道場・希望之園 wonderland.ngo",
  },
  description:
    "國際標準公民社會與 NGO 聯盟平台（wonderland.ngo）：聚焦 AI 資訊安全與 AI 詐騙防禦、聯盟論壇工作小組、遠端義工招募與透明複式點數生態。",
  metadataBase: new URL("https://wonderland.ngo"),
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: "水月道場・希望之園 wonderland.ngo",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-TW">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+TC:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <a href="#main" className="skip-link">
          跳至主要內容
        </a>
        <TopUtilityBar />
        <MainNavbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <AllianceFooter />
      </body>
    </html>
  );
}
