import type { Metadata } from "next";
import Link from "next/link";
import { getArtworks } from "@/lib/storage";
import ArtworkCard from "@/components/ArtworkCard";

export const metadata: Metadata = {
  title: "LEEHYUNART — Procreate Digital Art Gallery",
};

export default async function HomePage() {
  const artworks = await getArtworks();
  const featured = artworks.slice(0, 6);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden border-b border-gallery-border">
        {/* 배경 — featured 첫 이미지 */}
        {featured[0] && (
          <img
            src={featured[0].url}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover opacity-15 blur-sm scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-gallery-bg/60 via-gallery-bg/40 to-gallery-bg" />

        <div className="relative z-10 px-6 text-center">
          <p className="mb-4 text-xs tracking-[0.3em] text-gallery-gold uppercase">
            Digital Art Portfolio
          </p>
          <h1 className="text-5xl font-bold tracking-tight text-gallery-text md:text-7xl">
            LEEHYUNART
          </h1>
          <p className="mx-auto mt-6 max-w-md text-base text-gallery-muted">
            iPad Pro · Procreate로 담아낸 세계.
            <br />
            인물, 풍경, 추상, 일러스트.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link
              href="/gallery"
              className="rounded-sm border border-gallery-gold bg-gallery-gold/10 px-6 py-2.5 text-sm tracking-wider text-gallery-gold transition-colors hover:bg-gallery-gold/20"
            >
              갤러리 보기
            </Link>
            <Link
              href="/contact"
              className="rounded-sm border border-gallery-border px-6 py-2.5 text-sm tracking-wider text-gallery-muted transition-colors hover:border-gallery-border-hover hover:text-gallery-text"
            >
              연락하기
            </Link>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-xs tracking-widest text-gallery-gold uppercase">Featured Works</p>
            <h2 className="mt-1 text-2xl font-semibold text-gallery-text">최근 작품</h2>
          </div>
          <Link
            href="/gallery"
            className="text-sm text-gallery-muted underline-offset-4 hover:text-gallery-text hover:underline transition-colors"
          >
            전체 보기 →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {featured.map((artwork, i) => (
            <ArtworkCard key={artwork.id} artwork={artwork} priority={i < 3} />
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-gallery-border bg-gallery-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-gallery-border px-6 py-12">
          {[
            { value: artworks.length, label: "작품 수" },
            { value: "iPad Pro", label: "디바이스" },
            { value: "Procreate", label: "툴" },
          ].map(({ value, label }) => (
            <div key={label} className="px-6 text-center">
              <p className="text-2xl font-bold text-gallery-gold">{value}</p>
              <p className="mt-1 text-xs tracking-widest text-gallery-muted uppercase">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="text-xs tracking-widest text-gallery-gold uppercase mb-4">About</p>
        <h2 className="text-2xl font-semibold text-gallery-text mb-6">아티스트 소개</h2>
        <p className="text-gallery-muted leading-relaxed">
          디지털 드로잉을 통해 일상의 감정과 상상 속 세계를 기록합니다.
          iPad Pro와 Procreate의 다양한 브러시를 활용해 수채화, 수묵화,
          일러스트 등 다양한 스타일을 탐구하고 있습니다.
        </p>
        <Link
          href="/contact"
          className="mt-8 inline-block text-sm text-gallery-gold underline-offset-4 hover:underline"
        >
          협업 문의 →
        </Link>
      </section>
    </div>
  );
}
