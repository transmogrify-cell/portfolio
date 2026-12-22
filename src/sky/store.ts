"use client";
import { create } from "zustand";
import { MONTHS, delhiMonth, meltFromTemp, monthOf } from "./months";

export type Weather = "clear" | "cloud" | "fog" | "rain" | "storm" | "snow" | "wind";

export type Live = {
  temp: number;
  weather: Weather;
  /** km/h, and the direction it blows from in degrees. */
  wind: number;
  from: number;
  cloud: number;
  day: boolean;
  place: string;
};

type Sky = {
  month: number;
  /** True while the month follows the calendar. */
  monthIsNow: boolean;
  weather: "live" | Weather;
  live: Live | null;
  liveState: "loading" | "ready" | "failed";
  motion: boolean;
  /** A snowflake the visitor drew: strokes in one 60 degree wedge, unit coordinates. */
  flake: number[][] | null;
  setMonth: (n: number | "now") => void;
  setWeather: (w: "live" | Weather) => void;
  setMotion: (on: boolean) => void;
  setFlake: (f: number[][] | null) => void;
};

export const useSky = create<Sky>((set) => ({
  month: 12,
  monthIsNow: true,
  weather: "live",
  live: null,
  liveState: "loading",
  motion: true,
  flake: null,
  setMonth: (n) => {
    const month = n === "now" ? delhiMonth() : n;
    if (typeof document !== "undefined") document.documentElement.dataset.month = String(month);
    set({ month, monthIsNow: n === "now" });
  },
  setWeather: (weather) => set({ weather }),
  setMotion: (motion) => {
    document.documentElement.dataset.motion = motion ? "on" : "off";
    try {
      localStorage.setItem("motion", motion ? "on" : "off");
    } catch {}
    set({ motion });
  },
  setFlake: (flake) => {
    try {
      if (flake) localStorage.setItem("flake", JSON.stringify(flake));
      else localStorage.removeItem("flake");
    } catch {}
    set({ flake });
  },
}));

/** The weather in force: picked by the visitor, or live, or calm if neither is known. */
export const weatherOf = (s: Pick<Sky, "weather" | "live">): Weather =>
  s.weather === "live" ? (s.live?.weather ?? "clear") : s.weather;

/** Sideways push from -1 to 1. Wind from the west carries things to the right. */
export const windOf = (s: Pick<Sky, "weather" | "live">): number => {
  if (s.weather === "wind") return 0.85;
  if (s.weather === "storm") return -0.6;
  if (!s.live || s.weather !== "live") return 0.12;
  const x = Math.sin(((s.live.from + 180) * Math.PI) / 180);
  return Math.max(-1, Math.min(1, x * (s.live.wind / 32)));
};

/** How far the letters have melted, 0 to 1. Real temperature when the month is now. */
export const meltOf = (s: Pick<Sky, "month" | "monthIsNow" | "live">): number =>
  s.monthIsNow && s.live ? meltFromTemp(s.live.temp) : monthOf(s.month).melt;

const codeToWeather = (code: number, wind: number, cloud: number): Weather => {
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (wind >= 28) return "wind";
  return cloud > 60 ? "cloud" : "clear";
};

const DELHI = { lat: 28.61, lon: 77.21, place: "New Delhi" };

export async function loadWeather(at: { lat: number; lon: number; place: string } = DELHI) {
  const q = new URLSearchParams({
    latitude: at.lat.toFixed(2),
    longitude: at.lon.toFixed(2),
    current: "temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,is_day",
    timezone: "auto",
  });
  try {
    // The free weather service is sometimes busy for a moment, so ask up to three times.
    let res: Response | null = null;
    for (const pause of [0, 2500, 6000]) {
      if (pause) await new Promise((r) => setTimeout(r, pause));
      res = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`, { signal: AbortSignal.timeout(9000) }).catch(() => null);
      if (res?.ok) break;
    }
    if (!res?.ok) throw new Error("no weather");
    const c = (await res.json()).current;
    const live: Live = {
      temp: c.temperature_2m,
      weather: codeToWeather(c.weather_code, c.wind_speed_10m, c.cloud_cover),
      wind: c.wind_speed_10m,
      from: c.wind_direction_10m,
      cloud: c.cloud_cover,
      day: c.is_day === 1,
      place: at.place,
    };
    useSky.setState({ live, liveState: "ready" });
  } catch {
    useSky.setState((s) => ({ liveState: s.live ? "ready" : "failed" }));
  }
}

export const allMonths = MONTHS;
