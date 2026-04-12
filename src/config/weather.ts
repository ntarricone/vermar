export const WEATHER_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY ?? "",
  lat: process.env.NEXT_PUBLIC_WEATHER_LAT ?? "36.7213",
  lon: process.env.NEXT_PUBLIC_WEATHER_LON ?? "-4.4214",
  units: "metric" as const,
  lang: "es" as const,
};

export function getWeatherUrl(): string | null {
  if (!WEATHER_CONFIG.apiKey) return null;
  const { apiKey, lat, lon, units, lang } = WEATHER_CONFIG;
  return `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&lang=${lang}&appid=${apiKey}`;
}

export function weatherIconUrl(icon: string): string {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}
