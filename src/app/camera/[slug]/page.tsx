import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllCameras, getCameraBySlug } from "@/config/cameras";
import { toCameraStatus } from "@/lib/camera-status";
import { VideoPlayer } from "@/components/video-player";
import { LiveBadge } from "@/components/live-badge";
import { CameraCard } from "@/components/camera-card";
import { WeatherWidget } from "@/components/weather-widget";
import { ReportModal } from "@/components/report-modal";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MapPin, ArrowLeft } from "lucide-react";

export function generateStaticParams() {
  return getAllCameras().map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const camera = getCameraBySlug(params.slug);
  if (!camera) return {};
  return {
    title: `${camera.name} — Vermar`,
    description: camera.description ?? `Cámara en vivo de ${camera.name}, Costa del Sol`,
  };
}

export default async function CameraPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const camera = getCameraBySlug(slug);
  if (!camera) notFound();

  const status = toCameraStatus(camera.status);
  const otherCameras = getAllCameras().filter((c) => c.slug !== slug);

  return (
    <>
    <Header />
    {/* ── Full-width ad banner (below navbar) ── */}
    <div className="mt-16 px-4 pt-3">
      <div className="mx-auto max-w-7xl">
        <a
          href="#contacto"
          className="glass glass-hover flex flex-col items-center gap-2 rounded-2xl px-4 py-3 text-center transition-all animate-fade-in sm:flex-row sm:justify-center sm:gap-3 sm:px-6 sm:py-4"
        >
          <span className="text-xs font-medium text-white/50 sm:text-sm">
            📣 <span className="text-cyan-400">Tu publicidad acá</span> — Llegá a miles de visitantes de la costa.
          </span>
          <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold text-cyan-400">
            Contactanos
          </span>
        </a>
      </div>
    </div>

    <div className="px-4 pt-4 pb-12">
      <div className="mx-auto max-w-7xl">
        {/* Back link */}
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-white/40 transition-colors hover:text-white/70"
        >
          <ArrowLeft className="h-4 w-4" />
          Todas las cámaras
        </Link>

        {/* ── YouTube-style: video + sidebar ── */}
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Player */}
          <div className="glass glow overflow-hidden rounded-2xl animate-fade-in">
            <VideoPlayer
              youtubeVideoId={camera.youtubeVideoId}
              title={camera.name}
              status={status}
            />
          </div>

          {/* Right sidebar: info + weather + ads */}
          <div className="flex flex-col gap-5">
            {/* Camera info */}
            <div className="animate-slide-up">
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-white sm:text-2xl">{camera.name}</h1>
                <LiveBadge status={status} />
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-white/45 sm:text-sm">
                <MapPin className="h-3.5 w-3.5" />
                {camera.location} — {camera.zone}
              </div>
              {camera.description && (
                <p className="mt-2 text-xs text-white/40 sm:text-sm">
                  {camera.description}
                </p>
              )}
              <div className="mt-3">
                <ReportModal cameraSlug={camera.slug} cameraName={camera.name} />
              </div>
            </div>

            {/* Weather */}
            <WeatherWidget />
          </div>
        </div>

        {/* ── Other cameras ── */}
        {otherCameras.length > 0 && (
          <section className="mt-8 animate-slide-up" style={{ animationDelay: "0.15s" }}>
            <h2 className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-white/35">
              Otras cámaras
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {otherCameras.map((c) => (
                <CameraCard key={c.slug} camera={c} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
    <Footer />
    </>
  );
}
