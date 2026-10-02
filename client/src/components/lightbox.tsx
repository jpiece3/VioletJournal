import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Photo } from "@shared/types";
import { Picture } from "./media";
import { RichText } from "./rich-text";

interface LightboxProps {
  photos: Photo[];
  index: number | null;
  onChange: (index: number | null) => void;
}

export function Lightbox({ photos, index, onChange }: LightboxProps) {
  const touchX = useRef<number | null>(null);
  const open = index !== null && photos[index];
  const step = (by: number) => index !== null && onChange((index + by + photos.length) % photos.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  });

  if (!open) return null;
  const photo = photos[index];
  const many = photos.length > 1;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo"
      className="fixed inset-0 z-[100] flex flex-col bg-[#FDFBF7]/97 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]"
      onClick={() => onChange(null)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null || !many) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-muted-foreground">
        <span className="text-xs tracking-[0.2em] font-sans">{many ? `${index + 1} / ${photos.length}` : ""}</span>
        <button aria-label="Close" className="p-2 rounded-full hover:bg-secondary/60 hover:text-foreground transition-colors">
          <X size={22} strokeWidth={1.5} />
        </button>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-16 pb-4">
        <Picture
          key={photo.key}
          media={photo}
          alt={photo.caption ? "" : "Photo"}
          loading="eager"
          className="max-h-full max-w-full object-contain rounded-lg shadow-[0_10px_40px_-10px_rgba(60,40,90,0.25)]"
          onClick={(e) => e.stopPropagation()}
        />
        {many && (
          <>
            <button
              aria-label="Previous photo"
              onClick={(e) => (e.stopPropagation(), step(-1))}
              className="hidden sm:flex absolute left-3 p-3 rounded-full bg-white/70 text-muted-foreground hover:text-primary shadow-sm"
            >
              <ChevronLeft size={22} strokeWidth={1.5} />
            </button>
            <button
              aria-label="Next photo"
              onClick={(e) => (e.stopPropagation(), step(1))}
              className="hidden sm:flex absolute right-3 p-3 rounded-full bg-white/70 text-muted-foreground hover:text-primary shadow-sm"
            >
              <ChevronRight size={22} strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>

      {photo.caption?.length ? (
        <p className="px-6 pb-6 text-center font-serif italic text-muted-foreground" onClick={(e) => e.stopPropagation()}>
          <RichText text={photo.caption} />
        </p>
      ) : null}
    </div>,
    document.body,
  );
}
