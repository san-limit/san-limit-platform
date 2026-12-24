import Link from "next/link";
import { dict, SUBJECTS } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

export default async function Home() {
  const lang = await getLang();
  const t = dict[lang];

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 px-6 py-16 text-white">
        <div className="absolute inset-0 bg-black/20" aria-hidden />
        <div className="relative max-w-2xl space-y-5">
          <h1 className="text-4xl font-black leading-tight sm:text-5xl">
            {t.heroTitle}
          </h1>
          <p className="text-lg text-blue-50">{t.heroSub}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/register"
              className="rounded-full bg-amber-400 px-6 py-3 font-bold text-blue-950 shadow hover:bg-amber-300"
            >
              {t.register}
            </Link>
            <Link
              href="/lessons"
              className="rounded-full border-2 border-white px-6 py-3 font-bold text-white hover:bg-white/10"
            >
              {t.howItWorks}
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-blue-900">
          {t.subjectsTitle}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SUBJECTS.map((subject) => (
            <Link
              key={subject}
              href="/lessons"
              className="rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-800 shadow-sm transition hover:border-blue-400 hover:text-blue-800"
            >
              {subject}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
