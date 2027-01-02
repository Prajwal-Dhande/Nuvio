import crypto from "crypto";
import { NextResponse } from "next/server";

// Override via server-side environment variables in Vercel/production:
// ADMIN_EMAIL and ADMIN_PASSWORD (never prefix with NEXT_PUBLIC_).
const DEFAULT_ADMIN_EMAIL = "prajwaldhande99@gmail.com";
const DEFAULT_ADMIN_PASSWORD = "admin@123";

function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const email =
    typeof (body as { email?: unknown })?.email === "string"
      ? (body as { email: string }).email.trim().toLowerCase()
      : "";
  const password =
    typeof (body as { password?: unknown })?.password === "string"
      ? (body as { password: string }).password
      : "";

  const expectedEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL)
    .trim()
    .toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Please enter both admin email and password." },
      { status: 400 }
    );
  }

  const emailMatch = safeEqual(email, expectedEmail);
  const passwordMatch = safeEqual(password, expectedPassword);

  if (!emailMatch || !passwordMatch) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin email or password." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    ok: true,
    email: expectedEmail,
  });
}
