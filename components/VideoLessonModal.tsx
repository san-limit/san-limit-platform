"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  src: string;
  title: string;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Guided Lesson Player — 16:9 video modal with full controls:
 * play/pause, seek bar, time display, volume, fullscreen, playback speed,
 * and ±15-second skip buttons with a center overlay flash.
 * Closes on backdrop click or Escape.
 */
export default function VideoLessonModal({ open, onClose, src, title }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);
  const [flash, setFlash] = useState<string | null>(null);

  const close = useCallback(() => {
    videoRef.current?.pause();
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  }

  function skip(seconds: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(
      Math.max(0, video.currentTime + seconds),
      video.duration || 0,
    );
    setFlash(seconds > 0 ? "+15s" : "−15s");
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 600);
  }

  function toggleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        ref={containerRef}
        className="w-full max-w-3xl overflow-hidden rounded-xl bg-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-slate-900 px-4 py-2">
          <p className="truncate text-sm font-semibold text-white">{title}</p>
          <button
            onClick={close}
            className="rounded-full px-2 text-lg leading-none text-white hover:bg-white/10"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="relative aspect-video bg-black">
          <video
            ref={videoRef}
            src={src}
            className="h-full w-full"
            onClick={togglePlay}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration);
              e.currentTarget.volume = volume;
            }}
          />
          {flash && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="rounded-full bg-black/60 px-5 py-2 text-2xl font-bold text-white">
                {flash}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2 bg-slate-900 px-4 py-3 text-white">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={(e) => {
              const video = videoRef.current;
              if (video) video.currentTime = Number(e.target.value);
            }}
            className="w-full accent-blue-500"
            aria-label="Seek"
          />
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <button
              onClick={() => skip(-15)}
              className="rounded bg-white/10 px-2 py-1 hover:bg-white/20"
            >
              −15s
            </button>
            <button
              onClick={togglePlay}
              className="rounded bg-blue-600 px-3 py-1 font-semibold hover:bg-blue-500"
            >
              {playing ? "⏸" : "▶"}
            </button>
            <button
              onClick={() => skip(15)}
              className="rounded bg-white/10 px-2 py-1 hover:bg-white/20"
            >
              +15s
            </button>
            <span className="tabular-nums text-slate-300">
              {formatTime(current)} / {formatTime(duration)}
            </span>
            <span className="mx-1 hidden h-4 w-px bg-white/20 sm:block" />
            <label className="flex items-center gap-1 text-slate-300">
              🔊
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVolume(v);
                  if (videoRef.current) videoRef.current.volume = v;
                }}
                className="w-20 accent-blue-500"
                aria-label="Volume"
              />
            </label>
            <select
              value={rate}
              onChange={(e) => {
                const r = Number(e.target.value);
                setRate(r);
                if (videoRef.current) videoRef.current.playbackRate = r;
              }}
              className="rounded bg-white/10 px-1 py-1 text-white"
              aria-label="Playback speed"
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => (
                <option key={r} value={r} className="text-black">
                  {r}×
                </option>
              ))}
            </select>
            <button
              onClick={toggleFullscreen}
              className="ml-auto rounded bg-white/10 px-2 py-1 hover:bg-white/20"
            >
              ⛶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
