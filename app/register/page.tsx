"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dict, type Lang } from "@/lib/i18n";

export default function RegisterPage() {
  // Default UI language is Haitian Creole; the nav switcher changes it.
  const [lang] = useState<Lang>("ht");
  const t = dict[lang];
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone") ?? "",
        town: form.get("town") ?? "",
        birthdate: form.get("birthdate"),
        password: form.get("password"),
        website: form.get("website") ?? "",
      }),
    });
    setBusy(false);
    if (res.ok) {
      const data = await res.json();
      setCreated(data.user.studentNumber);
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 2500);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message ?? "Erè. Tanpri verifye enfòmasyon yo epi eseye ankò.");
    }
  }

  if (created) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
        <h1 className="text-2xl font-bold text-green-800">{t.welcome}!</h1>
        <p className="text-slate-700">{t.yourNumber}:</p>
        <p className="text-4xl font-black tracking-wide text-blue-900">
          {created}
        </p>
        <p className="text-sm text-slate-600">
          Ekri nimewo sa a yon kote ki an sekirite. Se kle w pou w konekte.
        </p>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none";

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-center text-3xl font-black text-blue-900">
        {t.register}
      </h1>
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
          <span className="mb-1 block text-sm font-medium">{t.phone}</span>
          <input name="phone" type="tel" className={inputCls} autoComplete="tel" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{t.town}</span>
          <input name="town" className={inputCls} autoComplete="address-level2" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{t.birthdate} *</span>
          <input name="birthdate" type="date" required className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{t.password} *</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            className={inputCls}
            autoComplete="new-password"
          />
        </label>

        {/* Honeypot: hidden from people, tempting to bots. Leave empty. */}
        <div aria-hidden className="absolute left-[-9999px] top-[-9999px]">
          <label>
            Website
            <input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-blue-700 py-2.5 font-bold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {t.createAccount}
        </button>
        <p className="text-center text-sm text-slate-600">
          {t.haveAccount}{" "}
          <Link href="/login" className="font-semibold text-blue-800">
            {t.login}
          </Link>
        </p>
      </form>
    </div>
  );
}
