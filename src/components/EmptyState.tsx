"use client";

import type { ReactNode } from "react";
import Icon, { type IconName } from "./icons";

export default function EmptyState({
  icon = "journal",
  title,
  hint,
  action,
}: {
  icon?: IconName;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card-pad flex flex-col items-center justify-center py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 text-sky-400">
        <Icon name={icon} className="h-7 w-7" />
      </div>
      <p className="mt-4 text-base font-semibold text-white">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-slate-400">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
