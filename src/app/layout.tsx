import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";
import SwRegister from "@/components/SwRegister";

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
    <html lang="en">
      <body className="min-h-screen bg-navy-950 font-sans text-slate-100 antialiased">
        <SwRegister />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
