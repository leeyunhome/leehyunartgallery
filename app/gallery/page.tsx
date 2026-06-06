import type { Metadata } from "next";
import { getArtworks } from "@/lib/storage";
import GalleryGrid from "@/components/GalleryGrid";

export const metadata: Metadata = {
  title: "갤러리",
  description: "LEEHYUNART의 모든 작품을 카테고리별로 탐색하세요.",
};

export default async function GalleryPage() {
  const artworks = await getArtworks();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 animate-slide-up">
      <div className="mb-10">
        <p className="text-xs tracking-widest text-gallery-gold uppercase">Gallery</p>
        <h1 className="mt-1 text-3xl font-semibold text-gallery-text">전체 작품</h1>
      </div>

      <GalleryGrid artworks={artworks} />
    </div>
  );
}
