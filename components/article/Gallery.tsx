"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export interface GalleryImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

/** Крупная версия для полноэкранного просмотра (imgix-параметр w). */
const big = (url: string) => {
  try {
    const u = new URL(url);
    u.searchParams.set("w", "2000");
    u.searchParams.delete("h");
    return u.toString();
  } catch {
    return url;
  }
};

const Chevron = ({ dir }: { dir: "l" | "r" }) => (
  <svg viewBox="0 0 8 15" width="8" height="15" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" style={dir === "r" ? { transform: "scaleX(-1)" } : undefined}>
    <path d="M7 1 1.5 7.5 7 14" />
  </svg>
);
const Expand = () => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M1 5V1h4M9 1h4v4M13 9v4H9M5 13H1V9" />
  </svg>
);

/**
 * Галерея: лента со свайпом + индикатор-точки (макет «Images slider»), счётчик «2 / 5»,
 * стрелки (desktop) и просмотр на весь экран (клик по фото или кнопка).
 */
export function Gallery({ images }: { images: GalleryImage[] }) {
  const track = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(0);
  const n = images.length;
  const many = n > 1;

  const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const k = Math.max(0, Math.min(n - 1, i));
    el.scrollTo({ left: k * el.clientWidth, behavior: smooth() });
  };
  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const open = (i: number) => {
    setFull(i);
    dialog.current?.showModal();
  };
  const closed = () => {
    // вернуть ленту к тому кадру, на котором закрыли просмотр
    const el = track.current;
    if (el) el.scrollTo({ left: full * el.clientWidth, behavior: "auto" });
    setIndex(full);
  };
  const step = (d: number) => setFull((f) => Math.max(0, Math.min(n - 1, f + d)));

  return (
    <div className="gal" role="group" aria-roledescription="карусель" aria-label={`Галерея, ${n} изображений`}>
      <ul ref={track} className="gal-track" onScroll={onScroll}>
        {images.map((img, i) => (
          <li key={img.url + i} aria-label={`${i + 1} из ${n}`}>
            <button type="button" className="gal-open" onClick={() => open(i)} aria-label={`Открыть изображение ${i + 1} на весь экран`}>
              <Image src={img.url} alt={img.alt} fill sizes="(min-width:1280px) 712px, (min-width:768px) 724px, 358px" loading="lazy" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>

      <div className="gal-tools">
        {many && <span className="gal-count" aria-live="polite">{index + 1} / {n}</span>}
        <button type="button" className="gal-btn" onClick={() => open(index)} aria-label="На весь экран"><Expand /></button>
      </div>

      {many && (
        <>
          <button type="button" className="gal-arrow gal-prev" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Предыдущее изображение"><Chevron dir="l" /></button>
          <button type="button" className="gal-arrow gal-next" onClick={() => goTo(index + 1)} disabled={index === n - 1} aria-label="Следующее изображение"><Chevron dir="r" /></button>
          {n <= 8 ? (
            <div className="gal-dots">
              {images.map((_, i) => (
                <button key={i} type="button" onClick={() => goTo(i)} aria-label={`Изображение ${i + 1}`} aria-current={i === index ? "true" : undefined} />
              ))}
            </div>
          ) : (
            <div className="gal-bar" aria-hidden><span style={{ width: `${((index + 1) / n) * 100}%` }} /></div>
          )}
        </>
      )}

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Просмотр изображений"
        onClose={closed}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={big(images[full].url)} alt={images[full].alt} />
        <button type="button" className="lb-close" onClick={() => dialog.current?.close()} aria-label="Закрыть">✕</button>
        {many && (
          <>
            <button type="button" className="lb-arrow lb-prev" onClick={() => step(-1)} disabled={full === 0} aria-label="Предыдущее"><Chevron dir="l" /></button>
            <button type="button" className="lb-arrow lb-next" onClick={() => step(1)} disabled={full === n - 1} aria-label="Следующее"><Chevron dir="r" /></button>
            <span className="lb-count">{full + 1} / {n}</span>
          </>
        )}
      </dialog>
    </div>
  );
}
