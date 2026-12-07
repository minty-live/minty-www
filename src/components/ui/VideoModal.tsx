"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { useMarketingAllowed } from "@/components/consent/ConsentProvider";
import YouTubeGate from "@/components/consent/YouTubeGate";
import { useDict } from "@/i18n/DictionaryProvider";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  title: string;
}

export default function VideoModal({ isOpen, onClose, videoUrl, title }: VideoModalProps) {
  // "Play this video" on the cookie gate: this opening only (Cookie Policy §6).
  const [playOnce, setPlayOnce] = useState(false);
  const closeLabel = useDict().shared.video.close;
  const [seenOpen, setSeenOpen] = useState(isOpen);
  if (isOpen !== seenOpen) {
    setSeenOpen(isOpen);
    setPlayOnce(false);
  }
  const marketingAllowed = useMarketingAllowed();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Extract video ID from YouTube URL (supports both watch?v= and youtu.be/ formats)
  let videoId = "";
  const watchMatch = videoUrl.match(/[?&]v=([^&]+)/);
  const shortMatch = videoUrl.match(/youtu\.be\/([^?]+)/);
  videoId = watchMatch ? watchMatch[1] : shortMatch ? shortMatch[1] : "";

  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div
        className="bg-white rounded-[24px] w-full max-w-4xl aspect-video relative shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
          aria-label={closeLabel}
        >
          <Icon name="close" width={32} height={32} />
        </button>

        {/* Video Title (optional) */}
        <div className="absolute top-4 left-6 z-10">
          <h3 id="video-modal-title" className="text-white text-lg font-bold">
            {title}
          </h3>
        </div>

        {/* YouTube Embed, behind the cookie gate while Marketing is off */}
        {marketingAllowed || playOnce ? (
          <iframe
            width="100%"
            height="100%"
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="rounded-[24px]"
          />
        ) : (
          <YouTubeGate onPlayOnce={() => setPlayOnce(true)} className="rounded-[24px] pt-14" />
        )}
      </div>
    </div>
  );
}
