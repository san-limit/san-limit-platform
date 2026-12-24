"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dict } from "@/lib/i18n";

export default function LoginPage() {
  const t = dict.ht;
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: form.get("identifier"),
        password: form.get("password"),
      }),
    });
    setBusy(false);
    if (res.ok) {
      const data = await res.json();
      router.push(data.user.role === "ADMIN" ? "/admin" : "/dashboard");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message ?? "Enfòmasyon yo pa kòrèk.");
    }
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none";

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-center text-3xl font-black text-blue-900">
        {t.login}
      </h1>
      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{t.identifier}</span>
          <input name="identifier" required className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{t.password}</span>
          <input
            name="password"
            type="password"
            required
            className={inputCls}
            autoComplete="current-password"
          />
        </label>
        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-blue-700 py-2.5 font-bold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {t.login}
        </button>
        <p className="text-center text-sm text-slate-600">
          {t.noAccount}{" "}
          <Link href="/register" className="font-semibold text-blue-800">
            {t.register}
          </Link>
        </p>
      </form>
    </div>
  );
}
