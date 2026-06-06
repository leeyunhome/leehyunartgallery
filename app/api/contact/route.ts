import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email, subject, message } = body;

  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: "필수 필드 누락" }, { status: 400 });
  }

  // TODO: Resend API 연결
  // import { Resend } from "resend";
  // const resend = new Resend(process.env.RESEND_API_KEY);
  // await resend.emails.send({
  //   from: "noreply@leehyunartgallery.com",
  //   to: process.env.CONTACT_EMAIL!,
  //   subject: `[문의] ${subject}`,
  //   text: `이름: ${name}\n이메일: ${email}\n\n${message}`,
  // });

  console.log("[contact]", { name, email, subject, message });

  return NextResponse.json({ ok: true });
}
