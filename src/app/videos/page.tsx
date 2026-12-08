"use client";

import MediaBrowser from "@/components/MediaBrowser";

export default function VideosPage() {
  return (
    <MediaBrowser
      kind="video"
      title="Videos"
      subtitle="Training aur duty ki videos — preview, download aur share ke liye."
      icon="video"
    />
  );
}
