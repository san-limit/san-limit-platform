import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

export default async function LessonsPage() {
  const lang = await getLang();
  const t = dict[lang];
  const lessons = await prisma.lesson.findMany({
    orderBy: [{ subject: "asc" }, { level: "asc" }],
  });

  const bySubject = new Map<string, typeof lessons>();
  for (const lesson of lessons) {
    const list = bySubject.get(lesson.subject) ?? [];
    list.push(lesson);
    bySubject.set(lesson.subject, list);
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-black text-blue-900">{t.lessons}</h1>
      {[...bySubject.entries()].map(([subject, list]) => (
        <section key={subject}>
          <h2 className="mb-3 text-xl font-bold text-slate-800">{subject}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {list.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/lessons/${lesson.id}`}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-400"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
                  {t.level} {lesson.level}
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {lesson.title}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
