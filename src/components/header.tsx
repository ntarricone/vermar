import Link from "next/link";
import { Waves } from "lucide-react";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="glass border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Waves className="h-6 w-6 text-cyan-400" />
            <span className="text-xl font-bold tracking-tight">
              <span className="text-white">VER</span>
              <span className="text-cyan-400">MAR</span>
            </span>
          </Link>
          <p className="hidden text-sm text-white/40 sm:block">
            Cámaras en vivo — Costa del Sol
          </p>
        </div>
      </div>
    </header>
  );
}
