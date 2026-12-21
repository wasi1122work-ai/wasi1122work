import type { Metadata, Viewport } from "next";
import { Cinzel, Inter } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";
import SwRegister from "@/components/SwRegister";
import PhotoProtection from "@/components/PhotoProtection";

/* Citrine luxury style chosen by Wasi: Cinzel display headings + Inter body. */
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cinzel",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rescue Workspace 1122",
  description:
    "Personal professional work management for Rescue 1122 Minchinabad — daily journal, training, EMT work, media, reports and AI tools.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Rescue 1122",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { url: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#180c12",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-navy-950 font-sans text-slate-100 antialiased">
        <SwRegister />
        <PhotoProtection />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
