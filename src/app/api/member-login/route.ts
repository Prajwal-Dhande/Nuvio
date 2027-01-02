import crypto from "crypto";
import { NextResponse } from "next/server";

interface AllowedMember {
  email: string;
  matchHint: string;
  profile: {
    name: string;
    initials: string;
    color: string;
    role: string;
  };
}

// Only these two member accounts are permitted to sign in.
// Override the shared password via server-side MEMBER_PASSWORD env var if needed.
const DEFAULT_MEMBER_PASSWORD = "member@123";

const ALLOWED_MEMBERS: AllowedMember[] = [
  {
    email: "tanishasharma05@gmail.com",
    matchHint: "tanisha",
    profile: {
      name: "Tanisha Sharma",
      initials: "TS",
      color: "#2563EB",
      role: "Team Member",
    },
  },
  {
    email: "tanshrizade71@gmail.com",
    matchHint: "tanshri",
    profile: {
      name: "Tanshri Zade",
      initials: "TZ",
      color: "#059669",
      role: "Team Member",
    },
  },
];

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

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Please enter both email and password." },
      { status: 400 }
    );
  }

  const expectedPassword = process.env.MEMBER_PASSWORD || DEFAULT_MEMBER_PASSWORD;
  const matchedMember = ALLOWED_MEMBERS.find((member) =>
    safeEqual(email, member.email.toLowerCase())
  );
  const passwordMatch = safeEqual(password, expectedPassword);

  if (!matchedMember || !passwordMatch) {
    return NextResponse.json(
      { ok: false, error: "Invalid member email or password." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    ok: true,
    email: matchedMember.email,
    matchHint: matchedMember.matchHint,
    profile: matchedMember.profile,
  });
}
