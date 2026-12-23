import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PrelaunchBar } from "@/components/PrelaunchBar";
import { SiteRuntime } from "@/components/SiteRuntime";
import { ToTop } from "@/components/ToTop";
import { site } from "@/config/site";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/sections.css";

// Die Schrift liegt im Projekt (Inter Tight, Lizenz: fonts/OFL.txt). Weder Build noch Browser fragen bei Google an.
const sans = localFont({ src: "./fonts/inter-tight-latin.woff2", weight: "100 900", variable: "--font-inter-tight", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · Externer Brandschutzbeauftragter in Lampertheim und Umgebung`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  robots: site.indexable ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: site.name,
    // Titel und Beschreibung übernimmt Next.js von der jeweiligen Seite
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0A6B44",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={sans.variable} suppressHydrationWarning>
      <body>
        <PrelaunchBar />
        <Header />
        <main id="inhalt">{children}</main>
        <Footer />
        <ToTop />
        <SiteRuntime />
      </body>
    </html>
  );
}
