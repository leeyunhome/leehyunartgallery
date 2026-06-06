import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "연락하기",
  description: "작품 구매, 협업, 커미션 문의는 이 페이지를 통해 보내주세요.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-20 animate-slide-up">
      <div className="mb-12 text-center">
        <p className="text-xs tracking-widest text-gallery-gold uppercase">Contact</p>
        <h1 className="mt-2 text-3xl font-semibold text-gallery-text">연락하기</h1>
        <p className="mt-4 text-sm text-gallery-muted">
          작품 구매, 협업, 커미션 등 문의 사항을 보내주세요.
          <br />
          2영업일 이내에 회신드립니다.
        </p>
      </div>

      <ContactForm />
    </div>
  );
}
