"use client";

import { useRef, useState } from "react";

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
};

/**
 * Плеер вместо обложки на странице статьи-видео (макет: 712×340, r12, значок Play по центру,
 * длительность в правом верхнем углу). До первого запуска показывается постер и кнопка Play.
 */
export function VideoHero({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [duration, setDuration] = useState<number | null>(null);

  const play = () => {
    const v = ref.current;
    if (!v) return;
    setStarted(true);
    void v.play();
  };

  return (
    <div className="art-hero art-video">
      <video
        ref={ref}
        src={src}
        poster={poster}
        preload="metadata"
        playsInline
        controls={started}
        aria-label={title}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => setStarted(false)}
      />
      {!started && (
        <button type="button" className="art-play" onClick={play} aria-label="Смотреть видео">
          <svg viewBox="0 0 23 26" width="23" height="26" aria-hidden fill="currentColor"><path d="M1 1.5v23L21.5 13z" /></svg>
        </button>
      )}
      {!started && duration != null && Number.isFinite(duration) && <span className="art-duration">{fmt(duration)}</span>}
    </div>
  );
}
