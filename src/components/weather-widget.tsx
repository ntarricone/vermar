"use client";

import { useState, useEffect } from "react";
import type { WeatherData } from "@/types/weather";
import { WeatherState, windDirection } from "@/types/weather";
import { getWeatherUrl, weatherIconUrl } from "@/config/weather";
import { Wind, Droplets, Thermometer, ArrowUp, ArrowDown } from "lucide-react";

const DEMO: WeatherData = {
  temp: 18,
  feelsLike: 16,
  tempMin: 14,
  tempMax: 22,
  humidity: 72,
  windSpeed: 8,
  windDeg: 315,
  description: "Parcialmente nublado",
  icon: "03d",
};

export function WeatherWidget() {
  const [state, setState] = useState<WeatherState>(WeatherState.loading());

  useEffect(() => {
    const url = getWeatherUrl();
    if (!url) {
      setState(WeatherState.loaded(DEMO));
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(url!);
        if (!res.ok) throw new Error("API error");
        const j = await res.json();
        if (cancelled) return;
        setState(
          WeatherState.loaded({
            temp: Math.round(j.main.temp),
            feelsLike: Math.round(j.main.feels_like),
            tempMin: Math.round(j.main.temp_min),
            tempMax: Math.round(j.main.temp_max),
            humidity: j.main.humidity,
            windSpeed: Math.round(j.wind.speed * 1.944),
            windDeg: j.wind.deg ?? 0,
            description: j.weather[0].description,
            icon: j.weather[0].icon,
          }),
        );
      } catch {
        if (!cancelled) setState(WeatherState.loaded(DEMO));
      }
    }

    load();
    const id = setInterval(load, 10 * 60_000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  if (state.tag === "loading") {
    return (
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-center py-6">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400" />
        </div>
      </div>
    );
  }

  if (state.tag === "error") {
    return (
      <div className="glass rounded-2xl p-5">
        <p className="text-center text-sm text-white/40">{state.message}</p>
      </div>
    );
  }

  const w = state.data;

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-white/35">
        Clima actual
      </h3>

      <div className="flex items-center justify-between">
        <div>
          <span className="text-4xl font-bold tabular-nums text-white">{w.temp}°</span>
          <p className="mt-1 text-sm capitalize text-white/50">{w.description}</p>
          <div className="mt-1.5 flex gap-3 text-xs text-white/35">
            <span className="flex items-center gap-0.5">
              <ArrowDown className="h-3 w-3 text-cyan-400" />{w.tempMin}°
            </span>
            <span className="flex items-center gap-0.5">
              <ArrowUp className="h-3 w-3 text-orange-400" />{w.tempMax}°
            </span>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={weatherIconUrl(w.icon)} alt={w.description} width={64} height={64} className="opacity-80" />
      </div>

      <div className="mt-4 border-t border-white/8 pt-4 grid grid-cols-3 gap-2">
        <Stat icon={<Wind className="h-3.5 w-3.5" />} label="Viento" value={`${w.windSpeed} kts ${windDirection(w.windDeg)}`} />
        <Stat icon={<Droplets className="h-3.5 w-3.5" />} label="Humedad" value={`${w.humidity}%`} />
        <Stat icon={<Thermometer className="h-3.5 w-3.5" />} label="Sensación" value={`${w.feelsLike}°`} />
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-cyan-400">
        {icon}
      </div>
      <p className="text-[10px] text-white/35">{label}</p>
      <p className="text-xs font-medium text-white/70">{value}</p>
    </div>
  );
}
