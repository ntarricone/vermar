"use client";

import { useState } from "react";
import Link from "next/link";
import type { Camera } from "@/types/camera";
import { Radio, Wrench, WifiOff, Play } from "lucide-react";

interface CameraCardProps {
  camera: Camera;
}

export function CameraCard({ camera }: CameraCardProps) {
  const [loaded, setLoaded] = useState(false);

  const thumb = `https://img.youtube.com/vi/${camera.youtubeVideoId}/hqdefault.jpg`;
  const online = camera.status === "ACTIVE";

  const content = (
    <div className="relative aspect-[4/3] overflow-hidden bg-zinc-900">
      {!loaded && <div className="absolute inset-0 animate-pulse bg-zinc-800" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumb}
        alt={camera.name}
        className={`h-full w-full object-cover transition-all duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${online ? "group-hover:scale-105" : "grayscale"}`}
        onLoad={() => setLoaded(true)}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

      {online && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
            <Play className="h-5 w-5 fill-white text-white" />
          </div>
        </div>
      )}

      <div className="absolute top-2 left-2">
        {camera.status === "ACTIVE" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-semibold text-green-400 backdrop-blur-sm">
            <Radio className="h-2.5 w-2.5 animate-pulse" />
            EN VIVO
          </span>
        )}
        {camera.status === "MAINTENANCE" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-400 backdrop-blur-sm">
            <Wrench className="h-2.5 w-2.5" />
            MANT.
          </span>
        )}
        {camera.status === "OFFLINE" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-400 backdrop-blur-sm">
            <WifiOff className="h-2.5 w-2.5" />
            OFFLINE
          </span>
        )}
      </div>

      <div className="absolute right-0 bottom-0 left-0 p-3">
        <h3 className="text-sm font-semibold text-white">{camera.name}</h3>
        <p className="text-[11px] text-white/50">{camera.zone}</p>
      </div>
    </div>
  );

  if (!online) {
    return (
      <div className="group relative w-full overflow-hidden rounded-xl cursor-not-allowed opacity-50">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/camera/${camera.slug}`}
      className="group relative w-full overflow-hidden rounded-xl text-left transition-all duration-300 hover:ring-1 hover:ring-white/20 hover:scale-[1.02]"
    >
      {content}
    </Link>
  );
}
