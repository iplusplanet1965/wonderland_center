import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LocaleProvider, type Locale } from "@/components/i18n/LocaleProvider";
import { MemberPortalProvider } from "@/components/auth/MemberPortalProvider";
import { TopUtilityBar } from "@/components/layout/TopUtilityBar";
import { MainNavbar } from "@/components/layout/MainNavbar";
import { AllianceFooter } from "@/components/layout/AllianceFooter";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "水月道場・希望之園（Haven of Hope）｜國際 NGO 聯盟與 AI 防詐平台",
    template: "%s｜Haven of Hope · wonderland.ngo",
  },
  description:
    "International civil society & NGO alliance platform (wonderland.ngo): AI cybersecurity & anti-fraud defense, collaborative forum, remote volunteering, and double-entry civic points.",
  metadataBase: new URL("https://wonderland.ngo"),
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: "Haven of Hope · wonderland.ngo",
    images: [
      {
        url: "/images/watermoon/ai_fraud.jpg",
        width: 1200,
        height: 630,
        alt: "Haven of Hope · wonderland.ngo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/watermoon/ai_fraud.jpg"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialLocale: Locale = "zh-TW";
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get("wonderland_locale")?.value;
    if (raw === "en") initialLocale = "en";
  } catch {
    // Static fallback uses zh-TW and client hydrates saved preference
  }

  return (
    <html lang={initialLocale === "en" ? "en" : "zh-Hant-TW"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+TC:wght@400;500;600;700;800&family=Noto+Serif+TC:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <LocaleProvider initialLocale={initialLocale}>
          <MemberPortalProvider>
            <a href="#main" className="skip-link">
              {initialLocale === "en" ? "Skip to main content" : "跳至主要內容"}
            </a>
            <TopUtilityBar />
            <MainNavbar />
            <main id="main" className="flex-1">
              {children}
            </main>
            <AllianceFooter />
          </MemberPortalProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
