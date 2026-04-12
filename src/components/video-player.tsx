"use client";

import { useState, useCallback } from "react";
import type { CameraStatus } from "@/types/states";
import { PlayerState, match } from "@/types/states";

interface VideoPlayerProps {
  youtubeVideoId: string;
  title: string;
  status: CameraStatus;
}

export function VideoPlayer({ youtubeVideoId, title, status }: VideoPlayerProps) {
  // Derive initial player state from camera status ADT (rule: rerender-derived-state-no-effect)
  const [state, setState] = useState<PlayerState>(() =>
    match(status, {
      active: () => PlayerState.loading(),
      offline: () => PlayerState.offline("stream_down"),
      maintenance: () => PlayerState.offline("maintenance"),
    }),
  );

  const handleLoad = useCallback(() => setState(PlayerState.playing()), []);
  const handleError = useCallback(
    () => setState(PlayerState.error("Failed to load stream")),
    [],
  );
  const handleRetry = useCallback(() => setState(PlayerState.loading()), []);

  return (
    <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
      {match(state, {
        idle: () => <Shimmer />,

        loading: () => (
          <>
            <Shimmer />
            <Embed videoId={youtubeVideoId} title={title} onLoad={handleLoad} onError={handleError} />
          </>
        ),

        playing: () => (
          <Embed videoId={youtubeVideoId} title={title} onLoad={handleLoad} onError={handleError} visible />
        ),

        error: (s) => (
          <Overlay>
            <Icon d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" className="text-red-400" />
            <p className="text-zinc-300 font-medium">{s.message}</p>
            {s.retryable && (
              <button
                onClick={handleRetry}
                className="mt-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white text-sm font-medium transition-colors"
              >
                Reintentar
              </button>
            )}
          </Overlay>
        ),

        offline: (s) => {
          const cfg = {
            maintenance: {
              emoji: "🔧",
              heading: "En Mantenimiento",
              sub: "Estamos haciendo mejoras. Volvé pronto.",
            },
            stream_down: {
              emoji: "📡",
              heading: "Señal No Disponible",
              sub: "La cámara está fuera de línea.",
            },
          }[s.reason];

          return (
            <Overlay>
              <span className="text-4xl">{cfg.emoji}</span>
              <p className="text-zinc-200 font-semibold text-lg">{cfg.heading}</p>
              <p className="text-zinc-500 text-sm">{cfg.sub}</p>
            </Overlay>
          );
        },
      })}
    </div>
  );
}

/* ─── Sub-components ─────────────────────────────────── */

function Embed({
  videoId,
  title,
  onLoad,
  onError,
  visible = false,
}: {
  videoId: string;
  title: string;
  onLoad: () => void;
  onError: () => void;
  visible?: boolean;
}) {
  return (
    <iframe
      src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1`}
      title={title}
      className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      onLoad={onLoad}
      onError={onError}
    />
  );
}

function Shimmer() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-700 border-t-white" />
        <span className="text-sm text-zinc-400">Cargando transmisión…</span>
      </div>
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-900 px-6 text-center">
      {children}
    </div>
  );
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <div className={`flex h-14 w-14 items-center justify-center rounded-full bg-red-500/20`}>
      <svg className={`h-7 w-7 ${className ?? ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
      </svg>
    </div>
  );
}
