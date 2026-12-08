"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/lib/api-client";
import Icon from "./icons";
import { NAV_SECTIONS } from "./nav";

export default function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const current =
    NAV_SECTIONS.flatMap((s) => s.items).find((i) => i.href !== "/" && pathname.startsWith(i.href)) ??
    (pathname === "/" ? { label: "Dashboard" } : pathname === "/login" ? { label: "Login" } : { label: "Rescue Workspace 1122" });

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // Even if the server call fails, leave the protected area.
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-950/85 backdrop-blur">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span className="text-lg leading-none">{menuOpen ? "✕" : "☰"}</span>
          </button>
          <h1 className="truncate text-base font-bold text-white sm:text-lg">{current.label}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Rescue 1122
          </span>
          <button type="button" onClick={handleLogout} className="btn-ghost !min-h-10 !px-3 !py-1.5 text-xs" disabled={loggingOut}>
            <Icon name="logout" className="h-4 w-4" />
            {loggingOut ? "Logging out…" : "Logout"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="max-h-[70vh] overflow-y-auto border-t border-white/10 px-4 py-3 lg:hidden" aria-label="Mobile menu">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="mt-3 first:mt-0">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-widest text-slate-500">{section.label}</p>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className={`nav-link ${active ? "nav-link-active" : ""}`}
                      >
                        <Icon name={item.icon} className="h-5 w-5 shrink-0" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
