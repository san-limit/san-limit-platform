import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { createSession, setSessionCookie, publicUser } from "@/lib/auth";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }
  const { identifier, password } = parsed.data;

  // Login accepts the Student Number OR the email address.
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { studentNumber: identifier },
        { email: identifier.toLowerCase() },
      ],
    },
  });
  if (!user) {
    return NextResponse.json(
      { error: "invalid_credentials", message: "Enfòmasyon yo pa kòrèk." },
      { status: 401 },
    );
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return NextResponse.json(
      { error: "invalid_credentials", message: "Enfòmasyon yo pa kòrèk." },
      { status: 401 },
    );
  }

  const token = await createSession(user.id);
  await setSessionCookie(token);
  return NextResponse.json({ user: publicUser(user) });
}
