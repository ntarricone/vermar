export interface WeatherData {
  readonly temp: number;
  readonly feelsLike: number;
  readonly tempMin: number;
  readonly tempMax: number;
  readonly humidity: number;
  readonly windSpeed: number;
  readonly windDeg: number;
  readonly description: string;
  readonly icon: string;
}

export type WeatherState =
  | { readonly tag: "loading" }
  | { readonly tag: "loaded"; readonly data: WeatherData }
  | { readonly tag: "error"; readonly message: string };

export const WeatherState = {
  loading: (): WeatherState => ({ tag: "loading" }),
  loaded: (data: WeatherData): WeatherState => ({ tag: "loaded", data }),
  error: (message: string): WeatherState => ({ tag: "error", message }),
} as const;

const DIRS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"] as const;

export function windDirection(deg: number): string {
  return DIRS[Math.round(deg / 45) % 8];
}
