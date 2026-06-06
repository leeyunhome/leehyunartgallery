"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-sm border border-gallery-gold/30 bg-gallery-gold/5 p-8 text-center">
        <p className="text-2xl mb-3">✉️</p>
        <p className="text-gallery-text font-medium">메시지가 전송되었습니다!</p>
        <p className="mt-2 text-sm text-gallery-muted">2영업일 이내에 회신드리겠습니다.</p>
        <button
          onClick={() => { setStatus("idle"); setForm({ name: "", email: "", subject: "", message: "" }); }}
          className="mt-6 text-sm text-gallery-gold underline-offset-4 hover:underline"
        >
          새 메시지 작성
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="이름" required>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="홍길동"
          />
        </Field>
        <Field label="이메일" required>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="example@email.com"
          />
        </Field>
      </div>

      <Field label="제목" required>
        <input
          type="text"
          required
          value={form.subject}
          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          placeholder="커미션 문의 / 작품 구매 / 협업 제안"
        />
      </Field>

      <Field label="내용" required>
        <textarea
          required
          rows={6}
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          placeholder="문의 내용을 자세히 작성해 주세요..."
        />
      </Field>

      {status === "error" && (
        <p className="text-sm text-red-400">전송에 실패했습니다. 잠시 후 다시 시도해주세요.</p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-sm border border-gallery-gold bg-gallery-gold/10 py-3 text-sm tracking-wider text-gallery-gold transition-colors hover:bg-gallery-gold/20 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "loading" ? "전송 중..." : "메시지 보내기"}
      </button>
    </form>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactElement }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs tracking-wider text-gallery-muted uppercase">
        {label} {required && <span className="text-gallery-gold">*</span>}
      </label>
      {/* input/textarea에 공통 스타일 주입 */}
      <div className="[&_input]:w-full [&_textarea]:w-full [&_input,&_textarea]:rounded-sm [&_input,&_textarea]:border [&_input,&_textarea]:border-gallery-border [&_input,&_textarea]:bg-gallery-surface [&_input,&_textarea]:px-4 [&_input,&_textarea]:py-2.5 [&_input,&_textarea]:text-sm [&_input,&_textarea]:text-gallery-text [&_input,&_textarea]:placeholder:text-gallery-muted [&_input,&_textarea]:focus:border-gallery-border-hover [&_input,&_textarea]:focus:outline-none [&_textarea]:resize-none">
        {children}
      </div>
    </div>
  );
}
