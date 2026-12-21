import type { Metadata } from "next";
import PublicHome from "@/components/PublicHome";

const SITE_URL = "https://wasi1122.pages.dev";

export const metadata: Metadata = {
  title: "Waseem Akram — EMT, Community Instructor, Web Developer & SEO",
  description:
    "Waseem Akram (Wasi), EMT at Rescue 1122 Minchinabad and Community Instructor for CPR, First Aid, Fire Safety, Road Safety and Disaster Preparedness — also building fast modern websites with SEO for businesses and professionals. Agar aap ko bhi website banwani hai to rabta karein, pehle free demo dekho.",
  keywords: [
    "Waseem Akram",
    "Rescue 1122 Minchinabad",
    "EMT",
    "Community Instructor",
    "CPR training",
    "First Aid training",
    "Fire Safety training",
    "Road Safety",
    "Disaster Preparedness",
    "web development",
    "SEO",
    "website design Pakistan",
  ],
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    title: "Waseem Akram — Saving Lives. Building the Web.",
    description:
      "EMT & Community Instructor at Rescue 1122 Minchinabad. CPR, First Aid, Fire Safety, Road Safety and Disaster Preparedness training — plus modern websites and SEO.",
    url: `${SITE_URL}/`,
    siteName: "Waseem Akram",
  },
  twitter: {
    card: "summary",
    title: "Waseem Akram — EMT, Community Instructor, Web Developer & SEO",
    description:
      "Life-saving training and modern websites with SEO, from Minchinabad, Pakistan.",
  },
  robots: { index: true, follow: true },
};

/**
 * Public home page — no login needed. Wasi's private workspace lives
 * behind /login → /dashboard; visitors only see this public page.
 */
export default function HomePage() {
  return (
    <>
      {/* Preload the first hero photo so the top impression is instant */}
      <link rel="preload" as="image" href="/media/featured-v3/2026-11-16-1.webp" fetchPriority="high" />
      <PublicHome />
    </>
  );
}
