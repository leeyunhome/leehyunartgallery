import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center px-6">
      <p className="text-6xl font-bold text-gallery-border">404</p>
      <h2 className="mt-4 text-xl font-semibold text-gallery-text">페이지를 찾을 수 없습니다</h2>
      <p className="mt-2 text-sm text-gallery-muted">요청하신 페이지가 존재하지 않거나 이동되었습니다.</p>
      <Link
        href="/"
        className="mt-8 rounded-sm border border-gallery-border px-6 py-2.5 text-sm tracking-wider text-gallery-muted transition-colors hover:border-gallery-border-hover hover:text-gallery-text"
      >
        홈으로 돌아가기
      </Link>
    </div>
  );
}
