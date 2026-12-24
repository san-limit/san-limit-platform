"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dict, LANG_COOKIE, type Lang } from "@/lib/i18n";

type Props = {
  lang: Lang;
  user: { name: string; role: string } | null;
};

export default function Nav({ lang, user }: Props) {
  const t = dict[lang];
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function switchLang(next: Lang) {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    router.refresh();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const links = [
    { href: "/", label: t.home },
    { href: "/lessons", label: t.lessons },
    ...(user ? [{ href: "/dashboard", label: t.dashboard }] : []),
    ...(user?.role === "ADMIN" ? [{ href: "/admin", label: t.admin }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-blue-900/20 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-black tracking-wide text-blue-800">
          SAN LIMIT
        </Link>

        <div className="hidden items-center gap-4 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-700 hover:text-blue-800"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex overflow-hidden rounded-full border border-slate-300 text-xs font-semibold"
            role="group"
            aria-label="Language"
          >
            {(["ht", "fr", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => switchLang(l)}
                className={`px-2 py-1 uppercase ${
                  l === lang
                    ? "bg-blue-700 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {user ? (
            <button
              onClick={logout}
              className="rounded-full border border-blue-700 px-4 py-1.5 text-sm font-semibold text-blue-800 hover:bg-blue-50"
            >
              {t.logout}
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-blue-700 px-4 py-1.5 text-sm font-semibold text-blue-800 hover:bg-blue-50"
              >
                {t.login}
              </Link>
              <Link
                href="/register"
                className="hidden rounded-full bg-blue-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-800 sm:block"
              >
                {t.register}
              </Link>
            </>
          )}

          <button
            className="rounded-md border border-slate-300 px-2 py-1 text-slate-700 md:hidden"
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            ☰
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-2 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              {link.label}
            </Link>
          ))}
          {!user && (
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="block py-2 text-sm font-semibold text-blue-800"
            >
              {t.register}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
