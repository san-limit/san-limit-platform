import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { setupSchema } from "@/lib/validation";
import { createSession, setSessionCookie, publicUser } from "@/lib/auth";

// ONE-TIME owner setup (first-run pattern). The owner creates his own ADMIN
// account with his own password, in his own browser — no password ever
// passes through anyone else, and no seed env vars are needed in
// production. The route SELF-LOCKS: the moment any ADMIN exists, every
// further POST is refused with 403. Rate-limited with the auth routes in
// proxy.ts.

function formatNumber(n: number): string {
  return `SL-${String(n).padStart(6, "0")}`;
}

// The number sequence is global (owner included) so numbers never collide:
// on a fresh database the owner takes the first number, and student
// registration continues from there.
async function nextStudentNumber(): Promise<string> {
  const last = await prisma.user.findFirst({
    orderBy: { studentNumber: "desc" },
    select: { studentNumber: true },
  });
  if (!last) return formatNumber(1);
  const parsed = parseInt(last.studentNumber.replace(/\D/g, ""), 10);
  return formatNumber(Number.isNaN(parsed) ? 1 : parsed + 1);
}

async function adminExists(): Promise<boolean> {
  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    select: { id: true },
  });
  return Boolean(admin);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = setupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const data = parsed.data;

  if (await adminExists()) {
    return NextResponse.json(
      {
        error: "already_setup",
        message: "Lekòl la deja konfigire. Mèt lekòl la egziste deja.",
      },
      { status: 403 },
    );
  }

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

  // Retry a couple of times in case two requests race for a number.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash,
          role: "ADMIN",
          status: "VERIFIED",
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
        // If the collision is because another setup just created the owner,
        // the route is locked now — refuse instead of retrying.
        if (await adminExists()) {
          return NextResponse.json(
            { error: "already_setup" },
            { status: 403 },
          );
        }
        continue; // studentNumber or email collided; try again
      }
      throw err;
    }
  }
  return NextResponse.json({ error: "try_again" }, { status: 500 });
}
