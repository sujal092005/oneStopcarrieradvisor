"use client";

import * as React from "react";
import YouTube from "react-youtube";
import { Modal } from "@/components/ui/Modal";

export function VideoModal({
  open,
  onClose,
  videoId,
  title,
}: {
  open: boolean;
  onClose: () => void;
  videoId: string | null;
  title?: string;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title ?? "Video"}>
      {videoId ? (
        <div className="aspect-video w-full overflow-hidden rounded-2xl">
          <YouTube
            videoId={videoId}
            className="h-full w-full"
            iframeClassName="h-full w-full"
            opts={{
              playerVars: { autoplay: 1, rel: 0, modestbranding: 1 },
            }}
          />
        </div>
      ) : (
        <div className="text-sm text-white/70">No video selected.</div>
      )}
    </Modal>
  );
}

