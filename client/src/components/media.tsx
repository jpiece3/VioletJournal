import { useState, type ImgHTMLAttributes, type VideoHTMLAttributes } from "react";
import type { Media } from "@shared/types";

// Notion's file links expire after an hour. If one has, retry once through
// /api/file, which redirects to a fresh link.
function useFallback(media: Media) {
  const [src, setSrc] = useState(media.src);
  const onError = () => {
    if (media.fallback && src !== media.fallback) setSrc(media.fallback);
  };
  return { src, onError };
}

export function Picture({ media, ...props }: { media: Media } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src">) {
  const { src, onError } = useFallback(media);
  return <img src={src} onError={onError} loading="lazy" decoding="async" {...props} />;
}

export function Video({ media, ...props }: { media: Media } & Omit<VideoHTMLAttributes<HTMLVideoElement>, "src">) {
  const { src, onError } = useFallback(media);
  return <video src={src} onError={onError} controls playsInline preload="metadata" {...props} />;
}

export function Audio({ media }: { media: Media }) {
  const { src, onError } = useFallback(media);
  return <audio src={src} onError={onError} controls preload="metadata" className="w-full" />;
}
