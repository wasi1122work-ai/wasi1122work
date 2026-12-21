import type { Metadata } from "next";
import PublicChrome, { PageHeading } from "@/components/PublicChrome";
import MediaGallery from "@/components/MediaGallery";
import { FEATURED_COUNT, TOTAL_PHOTOS, TOTAL_VIDEOS } from "@/lib/public-media";

export const runtime = "edge";

const SITE_URL = "https://wasi1122.pages.dev";

export const metadata: Metadata = {
  title: "Training Media Gallery — Waseem Akram, Rescue 1122 Minchinabad",
  description:
    "Complete public archive of Rescue 1122 community training in Minchinabad: 567 photos and 33 videos of CPR, First Aid, Fire Safety, Rescue Scout (RSC) and practical demonstrations, November–December 2026.",
  keywords: [
    "Rescue 1122 gallery",
    "CPR training photos",
    "First Aid training Minchinabad",
    "Fire Safety training",
    "Rescue Scout RSC",
    "Waseem Akram",
  ],
  alternates: { canonical: `${SITE_URL}/media-gallery` },
  openGraph: {
    type: "website",
    title: "Training Media Gallery — Rescue 1122 Minchinabad",
    description:
      "567 photos and 33 videos: CPR, First Aid, Fire Safety, RSC and practical demonstrations, Nov–Dec 2026.",
    url: `${SITE_URL}/media-gallery`,
    siteName: "Waseem Akram",
    images: [{ url: `${SITE_URL}/media/featured-v3/2026-12-11-4.webp` }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Training Media Gallery — Rescue 1122 Minchinabad",
    description: "CPR, First Aid, Fire Safety and Rescue Scout training archive, Nov–Dec 2026.",
  },
  robots: { index: true, follow: true },
};

export default async function MediaGalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; date?: string }>;
}) {
  const params = await searchParams;
  return (
    <PublicChrome active="/media-gallery">
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        <PageHeading
          eyebrow="Training Media Gallery"
          title="Real training, real people, real skills"
          sub={`The complete public archive from November–December 2026: ${TOTAL_PHOTOS} photos and ${TOTAL_VIDEOS} videos across 15 training sessions in Minchinabad. ${FEATURED_COUNT} featured photos are professionally edited; every other item is colour-enhanced in your browser, and the originals stay untouched in Google Drive.`}
        />
        <div className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-3 text-sm">
          {[
            `${TOTAL_PHOTOS + TOTAL_VIDEOS} total items`,
            "15 sessions",
            `${FEATURED_COUNT} edited featured photos`,
            "Dates labelled honestly",
          ].map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-[#ff512f]/30 bg-[#ff512f]/10 px-4 py-1.5 font-semibold text-[#ffb59d]"
            >
              {chip}
            </span>
          ))}
        </div>
      </section>
      <MediaGallery
        initialCategory={params.category ?? ""}
        initialDate={params.date ?? ""}
      />
    </PublicChrome>
  );
}
