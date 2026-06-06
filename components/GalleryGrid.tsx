"use client";

import { useState, useMemo } from "react";
import type { Artwork, ArtworkCategory } from "@/lib/types";
import ArtworkCard from "./ArtworkCard";
import CategoryFilter from "./CategoryFilter";
import Lightbox from "./Lightbox";

interface Props {
  artworks: Artwork[];
  showFilter?: boolean;
  showSearch?: boolean;
  columns?: "3" | "4";
}

export default function GalleryGrid({
  artworks,
  showFilter = true,
  showSearch = true,
  columns = "4",
}: Props) {
  const [activeCategory, setActiveCategory] = useState<ArtworkCategory>("all");
  const [query, setQuery] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    let items = artworks;
    if (activeCategory !== "all") {
      items = items.filter((a) => a.category === activeCategory);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q)) ||
          a.category.toLowerCase().includes(q)
      );
    }
    return items;
  }, [artworks, activeCategory, query]);

  const counts = useMemo(() => {
    const c: Partial<Record<ArtworkCategory, number>> = {};
    for (const a of artworks) {
      c[a.category] = (c[a.category] ?? 0) + 1;
    }
    return c;
  }, [artworks]);

  const gridClass =
    columns === "4"
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
      : "grid-cols-2 sm:grid-cols-3";

  return (
    <div className="space-y-6">
      {(showSearch || showFilter) && (
        <div className="space-y-4">
          {showSearch && (
            <input
              type="search"
              placeholder="작품명, 태그 검색..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-sm border border-gallery-border bg-gallery-surface px-4 py-2.5 text-sm text-gallery-text placeholder:text-gallery-muted focus:border-gallery-border-hover focus:outline-none"
            />
          )}
          {showFilter && (
            <CategoryFilter
              active={activeCategory}
              onChange={setActiveCategory}
              counts={counts}
            />
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="py-20 text-center text-gallery-muted">
          <p className="text-4xl mb-4">🎨</p>
          <p>검색 결과가 없습니다.</p>
        </div>
      ) : (
        <div className={`grid gap-3 ${gridClass}`}>
          {filtered.map((artwork, i) => (
            <ArtworkCard
              key={artwork.id}
              artwork={artwork}
              priority={i < 4}
              onClick={() => setLightboxIndex(i)}
            />
          ))}
        </div>
      )}

      <p className="text-xs text-gallery-muted">
        {filtered.length}개 작품
        {filtered.length !== artworks.length && ` / 전체 ${artworks.length}개`}
      </p>

      {lightboxIndex !== null && (
        <Lightbox
          artwork={filtered[lightboxIndex]}
          onClose={() => setLightboxIndex(null)}
          onPrev={lightboxIndex > 0 ? () => setLightboxIndex((i) => i! - 1) : undefined}
          onNext={lightboxIndex < filtered.length - 1 ? () => setLightboxIndex((i) => i! + 1) : undefined}
        />
      )}
    </div>
  );
}
