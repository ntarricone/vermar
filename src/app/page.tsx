import { getAllCameras } from "@/config/cameras";
import { getActiveAds } from "@/config/ads";
import { CameraCard } from "@/components/camera-card";
import { AdSidebar } from "@/components/ad-sidebar";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function HomePage() {
  const cameras = getAllCameras();
  const ads = getActiveAds();
  const activeCount = cameras.filter((c) => c.status === "ACTIVE").length;

  if (cameras.length === 0) {
    return (
      <main className="min-h-screen">
        <Header />
        <div className="flex min-h-[80vh] items-center justify-center">
          <div className="text-center">
            <span className="mb-4 block text-4xl">📡</span>
            <h2 className="text-2xl font-semibold text-white/80">
              Sin cámaras disponibles
            </h2>
            <p className="mt-2 text-white/50">Volvé pronto</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col">
      <Header />

      <div className="flex-1 px-4 pt-20 pb-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            {/* ── Main: camera grid ── */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-white/35">
                  Cámaras
                </h2>
                <span className="text-[11px] text-white/25">
                  {activeCount} en vivo
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cameras.map((c) => (
                  <CameraCard key={c.slug} camera={c} />
                ))}
              </div>
            </div>

            {/* ── Sidebar: ads (desktop) ── */}
            {ads.length > 0 && (
              <aside className="hidden lg:flex flex-col sticky top-20 self-stretch">
                <AdSidebar ads={ads} />
              </aside>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
