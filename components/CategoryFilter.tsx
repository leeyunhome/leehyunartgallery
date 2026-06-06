"use client";

import type { ArtworkCategory } from "@/lib/types";

const CATEGORIES: { value: ArtworkCategory; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "인물", label: "인물" },
  { value: "풍경", label: "풍경" },
  { value: "추상", label: "추상" },
  { value: "일러스트", label: "일러스트" },
  { value: "기타", label: "기타" },
];

interface Props {
  active: ArtworkCategory;
  onChange: (cat: ArtworkCategory) => void;
  counts?: Partial<Record<ArtworkCategory, number>>;
}

export default function CategoryFilter({ active, onChange, counts }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map(({ value, label }) => {
        const count = value === "all" ? undefined : counts?.[value];
        return (
          <button
            key={value}
            onClick={() => onChange(value)}
            className={`rounded-full border px-4 py-1.5 text-sm tracking-wide transition-colors ${
              active === value
                ? "border-gallery-gold bg-gallery-gold/10 text-gallery-gold"
                : "border-gallery-border text-gallery-muted hover:border-gallery-border-hover hover:text-gallery-text"
            }`}
          >
            {label}
            {count !== undefined && (
              <span className="ml-1.5 text-xs opacity-60">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
