import type { AdSlot } from "@/config/ads";
import { ExternalLink } from "lucide-react";

export function AdSidebar({ ads }: { ads: AdSlot[] }) {
  if (ads.length === 0) return null;

  return (
    <div className="flex flex-1 flex-col gap-4">
      {ads.map((ad) => (
        <a
          key={ad.id}
          href={ad.href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="glass glass-hover group flex flex-1 flex-col overflow-hidden rounded-2xl"
          style={{ backgroundColor: ad.bgColor ?? undefined }}
        >
          {ad.imageUrl && (
            <div className="aspect-[300/250] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ad.imageUrl}
                alt={ad.businessName}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          )}
          <div className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center">
            <div
              className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-dashed"
              style={{ borderColor: ad.accentColor ?? "rgba(6 182 212 / 0.4)" }}
            >
              <ExternalLink className="h-5 w-5" style={{ color: ad.accentColor ?? "#06b6d4" }} />
            </div>
            <p className="text-sm font-semibold text-white/90">{ad.businessName}</p>
            <p className="mt-1 text-xs leading-relaxed text-white/45">{ad.tagline}</p>
            <span
              className="mt-4 rounded-full px-3 py-1 text-[11px] font-medium"
              style={{
                background: `${ad.accentColor ?? "#06b6d4"}20`,
                color: ad.accentColor ?? "#22d3ee",
              }}
            >
              Más info
            </span>
          </div>
          <div className="mt-auto border-t border-white/5 px-4 py-1.5">
            <p className="text-[10px] text-white/20">Publicidad</p>
          </div>
        </a>
      ))}
    </div>
  );
}
