import { Suspense } from "react";
import AnalyticsPageviews from "@/components/AnalyticsPageviews";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Overpass } from "next/font/google";
import BackToTop from "@/components/BackToTop";
import PromoSplash from "@/components/PromoSplash";
import SiteNews from "@/components/SiteNews";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ScrollProgress from "@/components/ScrollProgress";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Space Apps Charlotte's site is set in Overpass, the Zamboni skin uses the same face.
const overpass = Overpass({
  variable: "--font-overpass",
  subsets: ["latin"],
  weight: ["800", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://furball-frenzy.sploosh.ai"),
  title: "Furball Frenzy: Mission Control",
  description:
    "A space mission design game starring the Polish elephants and their furball crew, built for the 2026 NASA Space Apps Challenge.",
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-binder="closed"
      data-binder-first=""
      className={`${geistSans.variable} ${geistMono.variable} ${overpass.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense><AnalyticsPageviews /></Suspense>
        <ScrollProgress />
        <SiteHeader />
        {children}
        <SiteFooter />
        <PromoSplash />
        <BackToTop />
        <SiteNews />
      </body>
    </html>
  );
}
