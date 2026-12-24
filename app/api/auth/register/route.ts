import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { createSession, setSessionCookie, publicUser } from "@/lib/auth";

function formatNumber(n: number): string {
  return `SL-${String(n).padStart(6, "0")}`;
}

async function nextStudentNumber(): Promise<string> {
  // Global sequence (owner included): the ADMIN created at /setup holds a
  // number too, so counting students only could hand out his number again.
  const last = await prisma.user.findFirst({
    orderBy: { studentNumber: "desc" },
    select: { studentNumber: true },
  });
  if (!last) return formatNumber(1);
  const parsed = parseInt(last.studentNumber.replace(/\D/g, ""), 10);
  return formatNumber(Number.isNaN(parsed) ? 1 : parsed + 1);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    // Honeypot filled or invalid data: answer quietly, create nothing.
    return NextResponse.json(
      { error: "validation", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email: data.email },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "email_taken", message: "Imèl sa a deja gen yon kont." },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const birthdate = new Date(`${data.birthdate}T00:00:00.000Z`);
  if (Number.isNaN(birthdate.getTime())) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }

  // Retry a couple of times in case two registrations race for a number.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone ? data.phone : null,
          town: data.town ? data.town : null,
          birthdate,
          passwordHash,
          role: "STUDENT",
          status: "PENDING",
          studentNumber: await nextStudentNumber(),
        },
      });
      const token = await createSession(user.id);
      await setSessionCookie(token);
      return NextResponse.json({ user: publicUser(user) }, { status: 201 });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        continue; // studentNumber or email collided; try again
      }
      throw err;
    }
  }
  return NextResponse.json({ error: "try_again" }, { status: 500 });
}
