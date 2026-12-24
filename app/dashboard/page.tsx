import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const lang = await getLang();
  const t = dict[lang];

  const [lessons, progress] = await Promise.all([
    prisma.lesson.findMany({ orderBy: [{ subject: "asc" }, { level: "asc" }] }),
    prisma.lessonProgress.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const byLesson = new Map(progress.map((p) => [p.lessonId, p]));
  const completedCount = progress.filter((p) => p.completed).length;

  // Continue where you stopped: the most recently touched unfinished lesson,
  // otherwise the first lesson not yet completed.
  const lastTouched = progress.find((p) => !p.completed);
  const nextLesson =
    (lastTouched && lessons.find((l) => l.id === lastTouched.lessonId)) ||
    lessons.find((l) => !byLesson.get(l.id)?.completed);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-blue-900">
          {t.welcome}, {user.name}
        </h1>
        <p className="text-slate-600">
          {t.yourNumber}:{" "}
          <span className="font-bold text-blue-900">{user.studentNumber}</span>{" "}
          ·{" "}
          {user.status === "VERIFIED" ? (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800">
              {t.verifiedBadge}
            </span>
          ) : (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
              {t.pendingBadge}
            </span>
          )}
        </p>
      </div>

      {user.status === "PENDING" && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900">
          {t.pendingNotice}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="font-semibold text-slate-800">
          {t.progress}: {completedCount} / {lessons.length}
        </p>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-blue-700"
            style={{
              width: lessons.length
                ? `${Math.round((completedCount / lessons.length) * 100)}%`
                : "0%",
            }}
          />
        </div>
        {nextLesson && (
          <p className="mt-3 text-sm">
            {t.continueLesson}:{" "}
            <Link
              href={`/lessons/${nextLesson.id}`}
              className="font-semibold text-blue-800 underline"
            >
              {nextLesson.subject} — {nextLesson.title}
            </Link>
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {lessons.map((lesson) => {
          const p = byLesson.get(lesson.id);
          return (
            <Link
              key={lesson.id}
              href={`/lessons/${lesson.id}`}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-400"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
                {lesson.subject} · {t.level} {lesson.level}
              </p>
              <p className="mt-1 font-semibold text-slate-900">{lesson.title}</p>
              <p className="mt-1 text-sm">
                {p?.completed ? (
                  <span className="text-green-700">✔ {t.completed}</span>
                ) : (
                  <span className="text-slate-500">{t.notCompleted}</span>
                )}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
