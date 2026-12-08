"use client";

import MediaBrowser from "@/components/MediaBrowser";

export default function DocumentsPage() {
  return (
    <MediaBrowser
      kind="document"
      title="Documents"
      subtitle="PDFs aur documents — certificates, letters aur reports."
      icon="docs"
    />
  );
}
