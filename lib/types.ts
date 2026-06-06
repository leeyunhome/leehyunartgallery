export type ArtworkCategory =
  | "all"
  | "인물"
  | "풍경"
  | "추상"
  | "일러스트"
  | "기타";

export interface Artwork {
  id: string;
  title: string;
  description?: string;
  /** Animated WebP or MP4 URL (Cloudflare R2) */
  url: string;
  /** Static thumbnail for fast grid loading */
  thumbnailUrl: string;
  category: ArtworkCategory;
  tags: string[];
  createdAt: string;
  dimensions?: { width: number; height: number };
}

export interface Manifest {
  artworks: Artwork[];
  updatedAt: string;
}
