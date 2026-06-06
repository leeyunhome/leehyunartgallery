"use client";

import { useState } from "react";
import Link from "next/link";
import type { Artwork } from "@/lib/types";

interface Props {
  artwork: Artwork;
  onClick?: () => void;
  priority?: boolean;
}

export default function ArtworkCard({ artwork, onClick, priority }: Props) {
  const [hovered, setHovered] = useState(false);

  const content = (
    <div
      className="group relative aspect-square cursor-pointer overflow-hidden rounded-sm border border-gallery-border bg-gallery-surface transition-all duration-300 hover:border-gallery-border-hover hover:shadow-lg hover:shadow-black/50"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      {/* 썸네일 → hover 시 animated WebP로 교체 */}
      <img
        src={hovered ? artwork.url : artwork.thumbnailUrl}
        alt={artwork.title}
        loading={priority ? "eager" : "lazy"}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* 애니메이션 아이콘 */}
      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-gallery-gold">
          ▶
        </span>
      </div>

      {/* 하단 오버레이 */}
      <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <p className="text-sm font-medium text-gallery-text">{artwork.title}</p>
        <p className="mt-0.5 text-xs text-gallery-muted">{artwork.category}</p>
      </div>
    </div>
  );

  if (onClick) return content;

  return (
    <Link href={`/artwork/${artwork.id}`} aria-label={artwork.title}>
      {content}
    </Link>
  );
}
