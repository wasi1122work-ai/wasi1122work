"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import MobileNav from "./MobileNav";

/**
 * App chrome wrapper. The public portfolio (/portfolio) renders bare —
 * no sidebar/topbar/mobile nav — so it can be shared with anyone.
 * Every other route keeps the private workspace shell exactly as before.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicPortfolio =
    pathname === "/portfolio" || pathname.startsWith("/portfolio/");

  if (isPublicPortfolio) {
    return <>{children}</>;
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
