"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./icons";
import { NAV_SECTIONS } from "./nav";

function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-3 px-2 py-1">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 font-display text-lg font-black tracking-wide text-white shadow-lg shadow-blue-900/50">
        1122
      </span>
      <span className="leading-tight">
        <span className="block font-display text-sm font-bold tracking-wide text-white">Rescue Workspace</span>
        <span className="block text-xs font-semibold tracking-widest text-orange-400">1122 • MINCHINABAD</span>
      </span>
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-navy-900/95 backdrop-blur lg:flex">
      <div className="px-4 pb-2 pt-5">
        <Logo />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Main navigation">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mt-5 first:mt-3">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">
              {section.label}
            </p>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link href={item.href} className={`nav-link ${active ? "nav-link-active" : ""}`} aria-current={active ? "page" : undefined}>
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
      <div className="border-t border-white/10 p-4">
        <p className="text-xs leading-relaxed text-slate-500">
          Waseem Akram — EMT &amp; Community Instructor
          <br />
          Rescue 1122 Minchinabad
        </p>
      </div>
    </aside>
  );
}
