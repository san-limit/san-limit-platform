import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import LessonPlayer from "@/components/LessonPlayer";

export default async function LessonDetailPage({
  params,
}: PageProps<"/lessons/[id]">) {
  const { id } = await params;
  const lesson = await prisma.lesson.findUnique({ where: { id } });
  if (!lesson) notFound();

  const lang = await getLang();
  const t = dict[lang];
  const user = await getCurrentUser();
  const progress = user
    ? await prisma.lessonProgress.findUnique({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      })
    : null;

  return (
    <article className="space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
          {lesson.subject} · {t.level} {lesson.level}
        </p>
        <h1 className="text-3xl font-black text-blue-900">{lesson.title}</h1>
      </header>

      <LessonPlayer
        lessonId={lesson.id}
        title={lesson.title}
        videoUrl={lesson.videoUrl}
        initialCompleted={Boolean(progress?.completed)}
        isLoggedIn={Boolean(user)}
      />

      <div className="prose max-w-none whitespace-pre-line rounded-2xl border border-slate-200 bg-white p-6 leading-relaxed text-slate-800 shadow-sm">
        {lesson.content}
      </div>
    </article>
  );
}
