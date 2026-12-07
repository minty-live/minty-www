"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import Icon from "@/components/ui/Icon";
import { useMarketingAllowed } from "@/components/consent/ConsentProvider";
import YouTubeGate from "@/components/consent/YouTubeGate";
import { useDict } from "@/i18n/DictionaryProvider";
import { fmt } from "@/i18n/format";

/** Pull the video id out of any YouTube URL form. */
function youtubeId(videoUrl: string): string {
  if (videoUrl.includes("/embed/")) return videoUrl.split("/embed/")[1].split(/[?&#]/)[0];
  if (videoUrl.includes("youtu.be/")) return videoUrl.split("youtu.be/")[1].split(/[?&#]/)[0];
  if (videoUrl.includes("watch?v=")) return videoUrl.split("watch?v=")[1].split("&")[0];
  return "";
}

function buildEmbedUrl(videoUrl: string): string {
  const params = new URLSearchParams({
    autoplay: "1",
    // Start with sound — playback is always kicked off by a click on the
    // poster, so the browser's user-activation requirement is already met.
    // Where a browser still refuses (iOS Safari, a fresh profile), it starts
    // muted instead and the "Tap for sound" button below comes back.
    mute: "0",
    // Native chrome: draggable timeline, elapsed/total time, volume,
    // fullscreen. Set to '0' to hide it again.
    controls: "1",
    // Suppresses on-video annotation cards.
    iv_load_policy: "3",
    // Keeps end-screen suggestions within this channel.
    rel: "0",
    // Stops iOS from forcing the video into its native fullscreen player.
    playsinline: "1",
    enablejsapi: "1",
  });
  return `https://www.youtube.com/embed/${youtubeId(videoUrl)}?${params}`;
}

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  /** Local path or absolute URL. Falls back to YouTube's own poster frame. */
  thumbnail?: string;
  /**
   * Controlled mode. Pass both to let a parent enforce one-open-at-a-time
   * across several players; omit both to let each manage itself.
   */
  isPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Poster width before playing — the player expands past this on click. */
  collapsedWidth?: string;
  /** Poster aspect ratio; the playing frame is always 16/9. */
  posterAspect?: string;
  /** Shown bottom-right of the poster, e.g. "4:13". Hidden when empty. */
  duration?: string;
  /** Set false when the surrounding card supplies its own close control. */
  showClose?: boolean;
  /** Set false when the parent already scrolls the container into view. */
  scrollOnPlay?: boolean;
  className?: string;
}

/**
 * Shared YouTube player: click the poster to start, autoplay muted with
 * YouTube's chrome hidden, then explicit "tap for sound" and fullscreen
 * affordances. Used by both the guide cards and the Xero walkthrough.
 */
export default function VideoPlayer({
  videoUrl,
  title,
  thumbnail,
  isPlaying: controlledPlaying,
  onPlayingChange,
  collapsedWidth = "max-w-[460px]",
  posterAspect = "aspect-video",
  duration,
  showClose = true,
  scrollOnPlay = true,
  className,
}: VideoPlayerProps) {
  const [uncontrolledPlaying, setUncontrolledPlaying] = useState(false);
  const t = useDict().shared.video;
  const isControlled = controlledPlaying !== undefined;
  const isPlaying = isControlled ? controlledPlaying : uncontrolledPlaying;

  const setPlaying = (next: boolean) => {
    if (!isControlled) setUncontrolledPlaying(next);
    onPlayingChange?.(next);
  };

  // Optimistic: the embed asks for sound. The listener below flips this back
  // to true only if the player reports that the browser forced it muted.
  const [isMuted, setIsMuted] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // hqdefault, not maxresdefault — the latter 404s on videos that were never
  // uploaded at high enough resolution, which leaves a blank poster.
  const poster = thumbnail || `https://img.youtube.com/vi/${youtubeId(videoUrl)}/hqdefault.jpg`;
  const isLocalThumb = Boolean(thumbnail) && thumbnail!.startsWith("/");

  // Each newly opened video assumes sound again until the player says otherwise (adjusted during
  // render when isPlaying changes, rather than in an effect).
  const [seenPlaying, setSeenPlaying] = useState(isPlaying);
  // "Play this video" on the cookie gate: this video, this time only (Cookie Policy §6).
  const [playOnce, setPlayOnce] = useState(false);
  const marketingAllowed = useMarketingAllowed();
  if (isPlaying !== seenPlaying) {
    setSeenPlaying(isPlaying);
    setIsMuted(false);
    setPlayOnce(false);
  }
  const embedAllowed = marketingAllowed || playOnce;

  // The iframe reports its state (mute included) once we subscribe with a
  // `listening` message — that is what tells us whether the browser honoured
  // the unmuted autoplay or silently overrode it.
  useEffect(() => {
    if (!isPlaying) return;
    const onMessage = (event: MessageEvent) => {
      if (!event.origin.includes("youtube.com")) return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        const muted = data?.info?.muted;
        if (typeof muted === "boolean") setIsMuted(muted);
      } catch {
        // Non-JSON chatter from the embed — nothing to read.
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [isPlaying]);

  // Subscribe for state updates, then push unMute + play. Both are no-ops when
  // the browser already started it with sound; they recover the sound when a
  // stricter autoplay policy stepped in.
  const onIframeLoad = () => {
    const frame = iframeRef.current?.contentWindow;
    if (!frame) return;
    for (const message of [
      { event: "listening" },
      { event: "command", func: "unMute", args: [] },
      { event: "command", func: "playVideo", args: [] },
    ]) {
      frame.postMessage(JSON.stringify(message), "*");
    }
  };

  // Fallback for browsers that force the embed to start muted anyway.
  const unmute = () => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: "unMute", args: [] }),
      "*",
    );
    setIsMuted(false);
  };

  if (!videoUrl) return null;

  if (!isPlaying) {
    return (
      // The outer wrapper owns the width so playing can widen past the poster.
      <div
        className={cn(
          "mx-auto w-full transition-[max-width] duration-300 ease-out",
          collapsedWidth,
        )}
      >
        <button
          type="button"
          onClick={() => {
            setPlaying(true);
            if (scrollOnPlay) {
              setTimeout(() => {
                playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
              }, 100);
            }
          }}
          aria-label={fmt(t.play, { title })}
          className={cn(
            "relative w-full rounded-2xl overflow-hidden cursor-pointer group shadow-xs block border-0 p-0",
            posterAspect,
          )}
        >
          {isLocalThumb ? (
            <Image
              src={poster}
              alt={title}
              fill
              // Without an explicit sizes, `fill` defaults to 100vw and Next
              // picks a srcset entry for the whole viewport — soft on a poster
              // that is really ~880px. quality 100 avoids extra recompression.
              sizes="(min-width: 1024px) 880px, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-[1.02]"
              style={{ backgroundImage: `url('${poster}')` }}
            />
          )}

          <div className="absolute inset-0 bg-black/5 flex items-center justify-center transition-colors group-hover:bg-black/10">
            <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center shadow-md backdrop-blur-xs transform transition-transform group-hover:scale-110">
              <span className="text-ink-deep text-xl ml-1" aria-hidden="true">
                ▶
              </span>
            </div>
          </div>

          {duration && (
            <span className="absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-[12px] font-bold text-white backdrop-blur-xs">
              <Icon name="schedule" width={12} height={12} />
              {duration}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      ref={playerRef}
      className={cn(
        "relative overflow-hidden bg-[#EDF3F1]",
        "aspect-video mx-auto w-full rounded-2xl border border-emerald-50/50 shadow-inner transition-[max-width] duration-300 ease-out",
        className,
      )}
    >
      {embedAllowed ? (
        <iframe
          ref={iframeRef}
          width="100%"
          height="100%"
          src={buildEmbedUrl(videoUrl)}
          onLoad={onIframeLoad}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      ) : (
        <YouTubeGate onPlayOnce={() => setPlayOnce(true)} className="pt-14" />
      )}

      {/* Sound hint only — YouTube's bar handles volume, scrubbing and
          fullscreen now. Sits top-left so it clears the control bar. */}
      {embedAllowed && isMuted && (
        <button
          type="button"
          onClick={unmute}
          className="absolute top-3 left-3 z-20 flex min-h-11 items-center gap-1.5 rounded-xl bg-black/70 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs transition-colors hover:bg-black/85"
          aria-label={t.turnOnSound}
        >
          <Icon name="volume_off" width={16} height={16} />
          {t.tapForSound}
        </button>
      )}

      {showClose && (
        <button
          type="button"
          onClick={() => setPlaying(false)}
          className="absolute top-2 right-2 z-20 w-11 h-11 bg-black/60 text-white/90 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors duration-150 text-sm font-bold"
          aria-label={t.close}
        >
          ✕
        </button>
      )}
    </div>
  );
}
