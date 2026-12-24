import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { adminActionSchema } from "@/lib/validation";

/**
 * Owner-only student recovery + verification actions.
 *
 * - toggle-status:   flips a student PENDING <-> VERIFIED (the owner's
 *                    Haitian-identity verification gate).
 * - reset-password:  the owner sets a new temporary password for a student
 *                    who lost access to their email. The student's number,
 *                    record and progress are untouched; existing sessions
 *                    are closed so the old password stops working everywhere.
 * - update-email:    the owner corrects a student's email address
 *                    (uniqueness enforced).
 *
 * ADMIN role only, server-side. No student can reach this route's data.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = adminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const student = await prisma.user.findUnique({ where: { id } });
  if (!student || student.role !== "STUDENT") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  try {
    if (parsed.data.action === "toggle-status") {
      const updated = await prisma.user.update({
        where: { id },
        data: { status: student.status === "PENDING" ? "VERIFIED" : "PENDING" },
      });
      return NextResponse.json({ ok: true, status: updated.status });
    }

    if (parsed.data.action === "reset-password") {
      const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
      await prisma.$transaction([
        prisma.user.update({ where: { id }, data: { passwordHash } }),
        prisma.session.deleteMany({ where: { userId: id } }),
      ]);
      return NextResponse.json({ ok: true });
    }

    // update-email
    const updated = await prisma.user.update({
      where: { id },
      data: { email: parsed.data.email },
    });
    return NextResponse.json({ ok: true, email: updated.email });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "email_taken", message: "Imèl sa a deja gen yon kont." },
        { status: 409 },
      );
    }
    throw err;
  }
}
