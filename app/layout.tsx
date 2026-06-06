import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: {
    default: "LEEHYUNART — Procreate Digital Art Gallery",
    template: "%s | LEEHYUNART",
  },
  description:
    "iPad Pro와 Procreate로 그린 디지털 아트 포트폴리오. 인물, 풍경, 추상, 일러스트 작품 모음.",
  keywords: ["디지털 아트", "Procreate", "일러스트", "포트폴리오", "이현"],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "LEEHYUNART",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <Navigation />
        <main className="pt-16">{children}</main>
        <footer className="mt-24 border-t border-gallery-border py-10 text-center text-xs tracking-widest text-gallery-muted">
          <p>© {new Date().getFullYear()} LEEHYUNART. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
