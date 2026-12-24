"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { dict, type Lang } from "@/lib/i18n";

// One-time owner setup form. Rendered by app/setup/page.tsx ONLY while no
// ADMIN exists; the API route enforces the same lock server-side.
export default function SetupForm() {
  // Default UI language is Haitian Creole; the nav switcher changes it.
  const [lang] = useState<Lang>("ht");
  const t = dict[lang];
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    setBusy(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else if (res.status === 403) {
      setError("Lekòl la deja konfigire. Mèt lekòl la egziste deja.");
    } else {
      const data = await res.json().catch(() => ({}));
      setError(
        data.message ?? "Erè. Tanpri verifye enfòmasyon yo epi eseye ankò.",
      );
    }
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none";

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-black text-blue-900">
          Konfigirasyon mèt lekòl la
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Sa a se premye konfigirasyon an — li fèt yon sèl fwa. Kreye kont
          mèt lekòl la ak pwòp modpas ou. Apre sa, paj sa a ap fèmen pou
          toujou.
        </p>
      </div>
      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{t.name} *</span>
          <input name="name" required className={inputCls} autoComplete="name" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{t.email} *</span>
          <input
            name="email"
            type="email"
            required
            className={inputCls}
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">
            {t.password} (omwen 10 karaktè) *
          </span>
          <input
            name="password"
            type="password"
            required
            minLength={10}
            className={inputCls}
            autoComplete="new-password"
          />
        </label>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-blue-700 py-2.5 font-bold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          Kreye kont mèt lekòl la
        </button>
      </form>
    </div>
  );
}
