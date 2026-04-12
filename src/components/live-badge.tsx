import type { CameraStatus } from "@/types/states";
import { match } from "@/types/states";

export function LiveBadge({ status }: { status: CameraStatus }): React.ReactNode {
  return match<CameraStatus, React.ReactNode>(status, {
    active: () => (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-2.5 py-1 text-xs font-semibold text-red-400">
        <span className="relative flex h-2 w-2">
          <span className="animate-live absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
        </span>
        EN VIVO
      </span>
    ),
    offline: () => (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-500/20 px-2.5 py-1 text-xs font-semibold text-zinc-400">
        <span className="h-2 w-2 rounded-full bg-zinc-500" />
        Offline
      </span>
    ),
    maintenance: () => (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-400">
        <span className="h-2 w-2 rounded-full bg-amber-500" />
        Mantenimiento
      </span>
    ),
  });
}
