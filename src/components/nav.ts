import type { IconName } from "./icons";

export interface NavSection {
  label: string;
  items: { href: string; label: string; icon: IconName }[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Main",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: "home" },
      { href: "/journal", label: "Daily Journal", icon: "journal" },
      { href: "/events", label: "Events", icon: "events" },
    ],
  },
  {
    label: "Training",
    items: [
      { href: "/training", label: "All Training", icon: "training" },
      { href: "/cpr", label: "CPR", icon: "cpr" },
      { href: "/first-aid", label: "First Aid", icon: "firstaid" },
      { href: "/fire-safety", label: "Fire Safety", icon: "fire" },
      { href: "/road-safety", label: "Road Safety", icon: "road" },
      { href: "/emt", label: "EMT Work", icon: "emt" },
    ],
  },
  {
    label: "Media",
    items: [
      { href: "/gallery", label: "Gallery", icon: "gallery" },
      { href: "/videos", label: "Videos", icon: "video" },
      { href: "/documents", label: "Documents", icon: "docs" },
    ],
  },
  {
    label: "Reports & AI",
    items: [
      { href: "/reports/weekly", label: "Weekly Report", icon: "weekly" },
      { href: "/reports/monthly", label: "Monthly Report", icon: "monthly" },
      { href: "/ai-assistant", label: "AI Assistant", icon: "ai" },
      { href: "/ai-studio", label: "AI Studio", icon: "studio" },
      { href: "/social-planner", label: "Social Planner", icon: "social" },
    ],
  },
  {
    label: "System",
    items: [{ href: "/settings", label: "Settings", icon: "settings" }],
  },
];

export const MOBILE_NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/journal", label: "Journal", icon: "journal" },
  { href: "/training", label: "Training", icon: "training" },
  { href: "/gallery", label: "Gallery", icon: "gallery" },
  { href: "/settings", label: "Settings", icon: "settings" },
];
