"use client";

import type { ReactNode } from "react";
import Icon, { type IconName } from "./icons";

export default function StatCard({
  icon,
  label,
  value,
  sub,
  accent = "blue",
}: {
  icon: IconName;
  label: string;
  value: string | number;
  sub?: string;
  accent?: "blue" | "orange" | "green" | "sky";
}) {
  const accents: Record<string, string> = {
    blue: "bg-blue-600/20 text-blue-400",
    orange: "bg-orange-500/20 text-orange-400",
    green: "bg-emerald-500/20 text-emerald-400",
    sky: "bg-sky-500/20 text-sky-400",
  };
  return (
    <div className="card-pad">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-2xl font-bold text-white sm:text-3xl">{value}</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accents[accent]}`}>
          <Icon name={icon} className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

export type { ReactNode };
