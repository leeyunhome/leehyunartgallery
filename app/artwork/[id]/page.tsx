import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getArtwork, getArtworks } from "@/lib/storage";
import ArtworkCard from "@/components/ArtworkCard";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const artwork = await getArtwork(id);
  if (!artwork) return { title: "작품을 찾을 수 없음" };
  return {
    title: artwork.title,
    description: artwork.description,
    openGraph: {
      title: artwork.title,
      description: artwork.description,
      images: [{ url: artwork.thumbnailUrl }],
    },
  };
}

export async function generateStaticParams() {
  const artworks = await getArtworks();
  return artworks.map((a) => ({ id: a.id }));
}

export default async function ArtworkPage({ params }: Props) {
  const { id } = await params;
  const [artwork, allArtworks] = await Promise.all([getArtwork(id), getArtworks()]);
  if (!artwork) notFound();

  const related = allArtworks
    .filter((a) => a.id !== id && a.category === artwork.category)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 animate-slide-up">
      {/* 뒤로가기 */}
      <Link
        href="/gallery"
        className="mb-8 inline-flex items-center gap-2 text-sm text-gallery-muted hover:text-gallery-text transition-colors"
      >
        ← 갤러리로 돌아가기
      </Link>

      <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
        {/* 작품 뷰어 */}
        <div className="flex items-start justify-center">
          <img
            src={artwork.url}
            alt={artwork.title}
            className="max-h-[80vh] w-full rounded-sm object-contain shadow-2xl shadow-black/60"
          />
        </div>

        {/* 메타 정보 */}
        <aside className="space-y-6">
          <div>
            <p className="text-xs tracking-widest text-gallery-gold uppercase">{artwork.category}</p>
            <h1 className="mt-1 text-2xl font-semibold text-gallery-text">{artwork.title}</h1>
          </div>

          {artwork.description && (
            <p className="text-sm leading-relaxed text-gallery-muted">{artwork.description}</p>
          )}

          <div className="space-y-2 border-t border-gallery-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-gallery-muted">제작일</span>
              <span className="text-gallery-text">
                {new Date(artwork.createdAt).toLocaleDateString("ko-KR")}
              </span>
            </div>
            {artwork.dimensions && (
              <div className="flex justify-between">
                <span className="text-gallery-muted">해상도</span>
                <span className="text-gallery-text">
                  {artwork.dimensions.width} × {artwork.dimensions.height}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gallery-muted">카테고리</span>
              <span className="text-gallery-text">{artwork.category}</span>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs tracking-widest text-gallery-muted uppercase">태그</p>
            <div className="flex flex-wrap gap-1.5">
              {artwork.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-gallery-border px-3 py-1 text-xs text-gallery-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <Link
            href="/contact"
            className="block w-full rounded-sm border border-gallery-gold bg-gallery-gold/10 py-2.5 text-center text-sm tracking-wider text-gallery-gold transition-colors hover:bg-gallery-gold/20"
          >
            이 작품에 대해 문의하기
          </Link>
        </aside>
      </div>

      {/* 관련 작품 */}
      {related.length > 0 && (
        <section className="mt-20">
          <div className="mb-6">
            <p className="text-xs tracking-widest text-gallery-gold uppercase">Related</p>
            <h2 className="mt-1 text-xl font-semibold text-gallery-text">같은 카테고리 작품</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((a) => (
              <ArtworkCard key={a.id} artwork={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
