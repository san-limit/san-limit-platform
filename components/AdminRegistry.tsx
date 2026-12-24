"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type RegistryStudent = {
  id: string;
  name: string;
  studentNumber: string;
  email: string;
  phone: string | null;
  town: string | null;
  birthdate: string | null;
  createdAt: string;
  status: "PENDING" | "VERIFIED";
  progressDone: number;
  progressTotal: number;
};

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR");
}

export default function AdminRegistry({
  students,
}: {
  students: RegistryStudent[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<Record<string, string>>({});
  const [passwordDraft, setPasswordDraft] = useState<Record<string, string>>(
    {},
  );

  async function act(id: string, body: Record<string, unknown>) {
    setBusyId(id);
    setMessage(null);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusyId(null);
    if (res.ok) {
      setMessage("Fèt. ✓");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data.message ?? "Erè. Eseye ankò.");
    }
  }

  function toggleStatus(s: RegistryStudent) {
    const next = s.status === "PENDING" ? "VERIFYE" : "AN ATANT";
    if (!window.confirm(`Chanje estati ${s.name} (${s.studentNumber}) an ${next}?`)) {
      return;
    }
    void act(s.id, { action: "toggle-status" });
  }

  function resetPassword(s: RegistryStudent) {
    const pw = passwordDraft[s.id] ?? "";
    if (pw.length < 8) {
      setMessage("Nouvo modpas la dwe gen omwen 8 karaktè.");
      return;
    }
    if (
      !window.confirm(
        `Chanje modpas ${s.name} (${s.studentNumber})? Ansyen modpas la ap sispann mache touswit.`,
      )
    ) {
      return;
    }
    void act(s.id, { action: "reset-password", newPassword: pw });
    setPasswordDraft((d) => ({ ...d, [s.id]: "" }));
  }

  function updateEmail(s: RegistryStudent) {
    const email = (emailDraft[s.id] ?? s.email).trim();
    if (email === s.email) return;
    if (!window.confirm(`Chanje imèl ${s.name} an ${email}?`)) return;
    void act(s.id, { action: "update-email", email });
  }

  const inputCls =
    "w-full rounded border border-slate-300 px-2 py-1 text-sm focus:border-blue-600 focus:outline-none";
  const btnCls =
    "rounded-full px-3 py-1 text-xs font-bold disabled:opacity-50";

  if (students.length === 0) {
    return <p className="text-slate-600">Pa gen elèv nan lis sa a.</p>;
  }

  return (
    <div className="space-y-3">
      {message && (
        <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-900">
          {message}
        </p>
      )}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2">Elèv</th>
              <th className="px-3 py-2">Kontak</th>
              <th className="px-3 py-2">Estati</th>
              <th className="px-3 py-2">Pwogrè</th>
              <th className="px-3 py-2">Aksyon mèt lekòl la</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-t border-slate-100 align-top">
                <td className="px-3 py-3">
                  <p className="font-bold text-slate-900">{s.name}</p>
                  <p className="font-mono text-xs text-blue-900">
                    {s.studentNumber}
                  </p>
                  <p className="text-xs text-slate-500">
                    Vil: {s.town ?? "—"} · Fèt: {fmtDate(s.birthdate)} ·
                    Enskri: {fmtDate(s.createdAt)}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <p>{s.email}</p>
                  <p className="text-xs text-slate-500">{s.phone ?? "—"}</p>
                </td>
                <td className="px-3 py-3">
                  {s.status === "VERIFIED" ? (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800">
                      VERIFYE
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                      AN ATANT
                    </span>
                  )}
                </td>
                <td className="px-3 py-3">
                  {s.progressDone} / {s.progressTotal} leson fini
                </td>
                <td className="space-y-2 px-3 py-3">
                  <button
                    disabled={busyId === s.id}
                    onClick={() => toggleStatus(s)}
                    className={`${btnCls} ${
                      s.status === "PENDING"
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                    }`}
                  >
                    {s.status === "PENDING"
                      ? "Verifye idantite"
                      : "Remete an atant"}
                  </button>
                  <div className="flex gap-1">
                    <input
                      type="email"
                      className={inputCls}
                      defaultValue={s.email}
                      onChange={(e) =>
                        setEmailDraft((d) => ({ ...d, [s.id]: e.target.value }))
                      }
                      aria-label={`Nouvo imèl pou ${s.name}`}
                    />
                    <button
                      disabled={busyId === s.id}
                      onClick={() => updateEmail(s)}
                      className={`${btnCls} bg-blue-700 text-white hover:bg-blue-800`}
                    >
                      Chanje imèl
                    </button>
                  </div>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      className={inputCls}
                      placeholder="Nouvo modpas tanporè"
                      value={passwordDraft[s.id] ?? ""}
                      onChange={(e) =>
                        setPasswordDraft((d) => ({
                          ...d,
                          [s.id]: e.target.value,
                        }))
                      }
                      aria-label={`Nouvo modpas pou ${s.name}`}
                    />
                    <button
                      disabled={busyId === s.id}
                      onClick={() => resetPassword(s)}
                      className={`${btnCls} bg-amber-500 text-blue-950 hover:bg-amber-400`}
                    >
                      Chanje modpas
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
