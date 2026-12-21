import type { Metadata } from "next";
import PublicChrome from "@/components/PublicChrome";
import CertificateSearch from "@/components/CertificateSearch";
import RescueShield from "@/components/RescueShield";

export const metadata: Metadata = {
  title: "CPR Certificate Search — Rescue 1122 Minchinabad",
  description:
    "Download your CPR training certificate from Rescue 1122 Minchinabad. Search with your CNIC, phone number, full name or email — only your own certificate is shown.",
  alternates: { canonical: "https://wasi1122.pages.dev/certificates" },
  robots: { index: true, follow: true },
};

export default function CertificatesPage() {
  return (
    <PublicChrome active="/certificates">
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
        {/* Premium institution-issued certificate frame */}
        <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-[#d4af37]/50 bg-gradient-to-b from-[#2a1420] via-[#221019] to-[#180c12] px-5 py-10 shadow-2xl shadow-black/50 sm:px-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-[#d4af37]/30" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-5 rounded-[1.3rem] border border-white/10" />
          <div className="relative text-center">
            <div className="flex justify-center">
              <RescueShield className="h-20 w-20 shadow-xl shadow-[#dd2476]/30" />
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.4em] text-[#d4af37]">
              Punjab Emergency Service
            </p>
            <h1 className="mt-2 font-display text-3xl font-black tracking-wide text-white sm:text-5xl">
              Rescue 1122
            </h1>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.35em] text-[#ffb59d]">
              Community Rescue Station CRS 04 • Minchinabad
            </p>
            <div className="mx-auto mt-6 flex max-w-md items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d4af37]/70" />
              <span className="text-[#d4af37]">◆</span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d4af37]/70" />
            </div>
            <h2 className="mt-6 font-display text-2xl font-bold text-white sm:text-3xl">
              CPR Training Certificate
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#e7d5cf] sm:text-base">
              Prime Minister&apos;s National Program — Hands-on Training CPR and
              Bleeding Control. Apna certificate yahan se verify aur download
              karein, bina login ke.
            </p>
            <div className="mt-8 text-left">
              <CertificateSearch />
            </div>
            <div className="mt-8 grid gap-3 text-left text-xs text-[#c9ada6] sm:grid-cols-3">
              <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <strong className="block text-sm text-white">1. Search</strong>
                CNIC, phone, naam ya email likhein.
              </p>
              <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <strong className="block text-sm text-white">2. Verify</strong>
                Sirf aap ka apna record samne aayega.
              </p>
              <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <strong className="block text-sm text-white">3. Download</strong>
                Original PDF certificate download karein.
              </p>
            </div>
            <p className="mt-6 text-[11px] uppercase tracking-[0.25em] text-[#ab8f88]">
              Verified • Private • Institution Issued
            </p>
          </div>
        </div>
      </section>
    </PublicChrome>
  );
}
