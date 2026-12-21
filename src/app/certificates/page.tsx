import type { Metadata } from "next";
import PublicChrome, { PageHeading } from "@/components/PublicChrome";
import CertificateSearch from "@/components/CertificateSearch";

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
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
        <PageHeading
          eyebrow="CPR Certificates"
          title="Apna certificate download karein"
          sub="Rescue 1122 Minchinabad se CPR training karne walay apna certificate yahan se download kar sakte hain. Login ki zaroorat nahi — sirf apni maloomat likhein."
        />
        <div className="mt-10">
          <CertificateSearch />
        </div>
      </section>
    </PublicChrome>
  );
}
