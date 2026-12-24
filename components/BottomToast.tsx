"use client";

import { useEffect, useState } from "react";
import { dict, type Lang } from "@/lib/i18n";

const KEY = "sanlimit_toast_dismissed";

export default function BottomToast({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.localStorage.getItem(KEY)) setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center p-4">
      <div className="flex w-full max-w-xl items-center justify-between gap-4 rounded-xl bg-blue-800 px-4 py-3 text-white shadow-lg">
        <p className="text-sm">{t.toast}</p>
        <button
          className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold hover:bg-white/25"
          onClick={() => {
            window.localStorage.setItem(KEY, "1");
            setVisible(false);
          }}
        >
          {t.toastClose}
        </button>
      </div>
    </div>
  );
}
