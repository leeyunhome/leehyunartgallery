"use client";

import { useEffect, useCallback } from "react";
import Link from "next/link";
import type { Artwork } from "@/lib/types";

interface Props {
  artwork: Artwork;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export default function Lightbox({ artwork, onClose, onPrev, onNext }: Props) {
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev?.();
      if (e.key === "ArrowRight") onNext?.();
    },
    [onClose, onPrev, onNext]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [handleKey]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 animate-fade-in"
      onClick={onClose}
    >
      {/* 닫기 */}
      <button
        className="absolute right-4 top-4 p-2 text-gallery-muted hover:text-gallery-text transition-colors z-10"
        onClick={onClose}
        aria-label="닫기"
      >
        <span className="text-2xl">×</span>
      </button>

      {/* 이전 */}
      {onPrev && (
        <button
          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 text-gallery-muted hover:text-gallery-text transition-colors z-10"
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          aria-label="이전 작품"
        >
          <span className="text-3xl">‹</span>
        </button>
      )}

      {/* 다음 */}
      {onNext && (
        <button
          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-gallery-muted hover:text-gallery-text transition-colors z-10"
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          aria-label="다음 작품"
        >
          <span className="text-3xl">›</span>
        </button>
      )}

      {/* 콘텐츠 */}
      <div
        className="flex max-h-[90vh] w-full max-w-6xl flex-col gap-4 px-16 md:flex-row md:items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 이미지 */}
        <div className="flex flex-1 items-center justify-center">
          <img
            src={artwork.url}
            alt={artwork.title}
            className="max-h-[75vh] max-w-full rounded-sm object-contain shadow-2xl"
          />
        </div>

        {/* 메타 */}
        <div className="w-full shrink-0 space-y-4 md:w-64">
          <div>
            <p className="text-xs tracking-widest text-gallery-gold uppercase">
              {artwork.category}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-gallery-text">
              {artwork.title}
            </h2>
            {artwork.description && (
              <p className="mt-2 text-sm leading-relaxed text-gallery-muted">
                {artwork.description}
              </p>
            )}
          </div>

          <div className="space-y-2 text-xs text-gallery-muted">
            <p>{new Date(artwork.createdAt).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}</p>
            {artwork.dimensions && (
              <p>{artwork.dimensions.width} × {artwork.dimensions.height}px</p>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {artwork.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-gallery-border px-2.5 py-0.5 text-xs text-gallery-muted"
              >
                #{tag}
              </span>
            ))}
          </div>

          <Link
            href={`/artwork/${artwork.id}`}
            className="inline-block text-xs text-gallery-gold underline-offset-4 hover:underline"
          >
            작품 페이지 →
          </Link>
        </div>
      </div>
    </div>
  );
}
