import RescueShield from "./RescueShield";

const EMAIL = "wasi1122work@gmail.com";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/media-gallery", label: "Gallery" },
  { href: "/training-history", label: "Training History" },
  { href: "/demo", label: "Demo" },
  { href: "/certificates", label: "Certificates" },
  { href: "/#contact", label: "Contact" },
];

/** Shared Sunset Rescue chrome for public pages (bare layout, no sidebar). */
export default function PublicChrome({
  active,
  children,
}: {
  active: string;
  children: React.ReactNode;
}) {
  return (
    <div className="portfolio min-h-screen overflow-x-clip bg-[#180c12] text-[#faf3f0]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 right-[-10%] h-[34rem] w-[34rem] rounded-full bg-[#dd2476]/20 blur-3xl" />
        <div className="absolute left-[-12%] top-1/3 h-[28rem] w-[28rem] rounded-full bg-[#ff512f]/15 blur-3xl" />
        <div className="absolute bottom-[-20%] right-[10%] h-[26rem] w-[26rem] rounded-full bg-[#dd2476]/10 blur-3xl" />
      </div>

      <div className="relative">
        <header className="sticky top-0 z-40 border-b border-white/5 bg-[#180c12]/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <a href="/" className="flex items-center gap-3">
              <RescueShield className="h-11 w-11 shadow-lg shadow-[#dd2476]/30" />
              <span className="leading-tight">
                <span className="block font-display text-sm font-bold tracking-wide text-white">
                  Waseem Akram
                </span>
                <span className="block text-[11px] font-semibold tracking-widest text-[#ff8a5c]">
                  RESCUE 1122 • MINCHINABAD
                </span>
              </span>
            </a>
            <nav
              className="hidden items-center gap-6 text-sm font-medium text-[#e7d5cf] md:flex"
              aria-label="Public"
            >
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className={
                    active === l.href
                      ? "font-bold text-[#ffb59d]"
                      : "transition hover:text-white"
                  }
                >
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <a
                href="/certificates"
                className="inline-flex min-h-10 items-center rounded-full border border-[#d4af37]/70 bg-[#d4af37] px-4 py-2 text-sm font-black text-[#2a1420] shadow-lg shadow-[#d4af37]/25 transition hover:bg-[#f5d67b]"
              >
                Certificates
              </a>
              <a
                href="/login"
                className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-[#f3e6e0] transition hover:border-[#ff512f]/60 hover:text-white"
              >
                Login
              </a>
              <a
                href={`mailto:${EMAIL}?subject=Training%20%2F%20Website%20Enquiry`}
                className="btn-primary !min-h-10 !px-4 !py-2 text-sm"
              >
                Hire Me
              </a>
            </div>
          </div>
          <nav
            className="flex gap-1 overflow-x-auto px-4 pb-3 text-sm font-medium text-[#e7d5cf] md:hidden"
            aria-label="Public mobile"
          >
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 ${
                  active === l.href
                    ? "bg-[#ff512f]/20 font-bold text-[#ffb59d]"
                    : "bg-white/5"
                }`}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </header>

        {children}

        <footer className="border-t border-white/5 py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center text-sm text-[#ab8f88] sm:flex-row sm:px-6 sm:text-left">
            <p>
              © {new Date().getFullYear()} Waseem Akram — EMT &amp; Community
              Instructor, Rescue 1122 Minchinabad.
            </p>
            <p className="font-semibold text-[#c9ada6]">Saving lives. Building the web.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#ff8a5c]">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">{title}</h1>
      {sub ? <p className="mt-4 text-base leading-relaxed text-[#c9ada6] sm:text-lg">{sub}</p> : null}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const style =
    status === "Confirmed"
      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
      : status === "Schedule confirmed"
        ? "border-sky-400/40 bg-sky-400/10 text-sky-300"
        : status === "Review Required"
          ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
          : "border-white/15 bg-white/5 text-[#c9ada6]";
  return <span className={`badge border ${style}`}>{status}</span>;
}
