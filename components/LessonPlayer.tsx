"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import VideoLessonModal from "@/components/VideoLessonModal";
import { dict } from "@/lib/i18n";

type Props = {
  lessonId: string;
  title: string;
  videoUrl: string | null;
  initialCompleted: boolean;
  isLoggedIn: boolean;
};

export default function LessonPlayer({
  lessonId,
  title,
  videoUrl,
  initialCompleted,
  isLoggedIn,
}: Props) {
  const t = dict.ht;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState(initialCompleted);
  const [busy, setBusy] = useState(false);

  async function toggleComplete() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId, completed: !completed }),
    });
    setBusy(false);
    if (res.ok) {
      setCompleted(!completed);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      {videoUrl && (
        <button
          onClick={() => setOpen(true)}
          className="rounded-full bg-blue-700 px-5 py-2.5 font-bold text-white hover:bg-blue-800"
        >
          ▶ {t.watchVideo}
        </button>
      )}
      <button
        onClick={toggleComplete}
        disabled={busy}
        className={`rounded-full px-5 py-2.5 font-bold disabled:opacity-60 ${
          completed
            ? "border border-blue-700 text-blue-800 hover:bg-blue-50"
            : "bg-amber-400 text-blue-950 hover:bg-amber-300"
        }`}
      >
        {completed ? t.markIncomplete : t.markComplete}
      </button>
      {videoUrl && (
        <VideoLessonModal
          open={open}
          onClose={() => setOpen(false)}
          src={videoUrl}
          title={title}
        />
      )}
    </div>
  );
}
