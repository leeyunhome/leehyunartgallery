"use client";

interface Props {
  src: string;
  thumbnailUrl?: string;
  alt: string;
  /** grid 카드용: 썸네일 → hover 시 영상 재생 */
  mode?: "card" | "lightbox" | "detail";
  className?: string;
  hovered?: boolean;
}

function isVideo(url: string) {
  return /\.(mp4|webm|mov)$/i.test(url);
}

export default function MediaDisplay({
  src,
  thumbnailUrl,
  alt,
  mode = "card",
  className = "",
  hovered = false,
}: Props) {
  const video = isVideo(src);

  if (mode === "card") {
    if (video) {
      return (
        <>
          {/* 기본: 썸네일 이미지 */}
          {!hovered && (
            <img
              src={thumbnailUrl || src}
              alt={alt}
              loading="lazy"
              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
            />
          )}
          {/* hover: 자동재생 영상 */}
          {hovered && (
            <video
              src={src}
              autoPlay
              muted
              loop
              playsInline
              className={`h-full w-full object-cover transition-transform duration-500 scale-105 ${className}`}
            />
          )}
        </>
      );
    }
    return (
      <img
        src={hovered ? src : (thumbnailUrl || src)}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
      />
    );
  }

  if (mode === "lightbox") {
    if (video) {
      return (
        <video
          src={src}
          autoPlay
          muted
          loop
          playsInline
          controls
          className={`max-h-[75vh] max-w-full rounded-sm object-contain shadow-2xl ${className}`}
        />
      );
    }
    return (
      <img
        src={src}
        alt={alt}
        className={`max-h-[75vh] max-w-full rounded-sm object-contain shadow-2xl ${className}`}
      />
    );
  }

  // detail 페이지
  if (video) {
    return (
      <video
        src={src}
        autoPlay
        muted
        loop
        playsInline
        controls
        className={`max-h-[80vh] w-full rounded-sm object-contain shadow-2xl shadow-black/60 ${className}`}
      />
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`max-h-[80vh] w-full rounded-sm object-contain shadow-2xl shadow-black/60 ${className}`}
    />
  );
}
