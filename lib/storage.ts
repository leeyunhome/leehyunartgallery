import type { Artwork, ArtworkCategory, Manifest } from "./types";
import { MOCK_ARTWORKS } from "./mock-data";

const R2_PUBLIC_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

/** R2가 설정되어 있으면 manifest.json에서, 아니면 mock 데이터에서 작품 목록을 가져옵니다. */
export async function getArtworks(): Promise<Artwork[]> {
  if (R2_PUBLIC_URL) {
    try {
      const res = await fetch(`${R2_PUBLIC_URL}/manifest.json`, {
        next: { revalidate: 300 }, // 5분 캐시
      });
      if (!res.ok) throw new Error(`manifest fetch failed: ${res.status}`);
      const manifest: Manifest = await res.json();
      return manifest.artworks;
    } catch (err) {
      console.error("[storage] R2 fetch failed, falling back to mock:", err);
    }
  }
  return MOCK_ARTWORKS;
}

export async function getArtwork(id: string): Promise<Artwork | null> {
  const artworks = await getArtworks();
  return artworks.find((a) => a.id === id) ?? null;
}

export async function getArtworksByCategory(
  category: ArtworkCategory
): Promise<Artwork[]> {
  const artworks = await getArtworks();
  if (category === "all") return artworks;
  return artworks.filter((a) => a.category === category);
}

export function isR2Connected(): boolean {
  return Boolean(R2_PUBLIC_URL);
}
