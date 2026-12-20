"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import MobileNav from "./MobileNav";

/**
 * App chrome wrapper.
 *
 * Public routes (/, /portfolio, /media-gallery, /training-history,
 * /demo, /login) render bare — no sidebar,
 * topbar or mobile nav — so traffic can view the public site and
 * Wasi can sign in from a separate login page. Every other route is
 * the private workspace and keeps the full shell.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublic =
    pathname === "/" ||
    pathname === "/portfolio" ||
    pathname.startsWith("/portfolio/") ||
    pathname === "/media-gallery" ||
    pathname === "/training-history" ||
    pathname === "/demo" ||
    pathname === "/login";

  if (isPublic) {
    return pathname === "/login" ? (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">{children}</main>
    ) : (
      <>{children}</>
    );
  }

  return (
    <>
      <Sidebar />
      <div className="lg:pl-64">
        <TopBar />
        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:pb-10">
          {children}
        </main>
      </div>
      <MobileNav />
    </>
  );
}
