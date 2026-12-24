import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { progressSchema } from "@/lib/validation";

// A student only ever reads and writes their OWN progress.
// There is no way to list other students through this route (privacy law).

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const progress = await prisma.lessonProgress.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ progress });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }
  const lesson = await prisma.lesson.findUnique({
    where: { id: parsed.data.lessonId },
    select: { id: true },
  });
  if (!lesson) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const progress = await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: { userId: user.id, lessonId: parsed.data.lessonId },
    },
    create: {
      userId: user.id,
      lessonId: parsed.data.lessonId,
      completed: parsed.data.completed,
    },
    update: { completed: parsed.data.completed },
  });
  return NextResponse.json({ progress });
}
