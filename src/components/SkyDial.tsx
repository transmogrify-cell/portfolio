"use client";
import { Cloud, CloudFog, CloudLightning, CloudRain, LocateFixed, Pause, Play, Radio, RotateCcw, Snowflake, Sun, Wind, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MONTHS, monthOf } from "@/sky/months";
import { loadWeather, useSky, weatherOf, type Weather } from "@/sky/store";

const KINDS: { id: "live" | Weather; name: string; icon: typeof Sun }[] = [
  { id: "live", name: "Live", icon: Radio }, { id: "clear", name: "Clear", icon: Sun }, { id: "cloud", name: "Cloudy", icon: Cloud }, { id: "fog", name: "Fog", icon: CloudFog },
  { id: "rain", name: "Rain", icon: CloudRain }, { id: "storm", name: "Storm", icon: CloudLightning }, { id: "snow", name: "Snow", icon: Snowflake }, { id: "wind", name: "Windy", icon: Wind },
];
/** Each month's own accent, as twelve slices of the ring. */
const RING = `conic-gradient(from -15deg, ${MONTHS.map((m, i) => `${m.accent} ${i * 30}deg ${(i + 1) * 30}deg`).join(", ")})`;
const WORDS: Record<Weather, string> = { clear: "clear", cloud: "cloudy", fog: "foggy", rain: "raining", storm: "stormy", snow: "snowing", wind: "windy" };

/** Turns the page to any month or weather. By default it follows New Delhi, live. */
export function SkyDial() {
  const s = useSky();
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState<"" | "wait" | "no">("");
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const m = monthOf(s.month);
  const now = weatherOf(s);
  const Face = KINDS.find((k) => k.id === now)!.icon;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    addEventListener("pointerdown", away);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", key);
    };
  }, [open]);

  const turn = (e: React.PointerEvent) => {
    const r = ring.current!.getBoundingClientRect();
    const a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2));
    const n = (Math.round((a / (Math.PI * 2)) * 12 + 12) % 12) + 1;
    if (n !== useSky.getState().month) s.setMonth(n);
  };
  const locate = () => {
    setAsking("wait");
    navigator.geolocation.getCurrentPosition(
      (p) => loadWeather({ lat: p.coords.latitude, lon: p.coords.longitude, place: "Where you are" }).then(() => { setAsking(""); s.setWeather("live"); }),
      () => setAsking("no"),
      { timeout: 9000 },
    );
  };

  return (
    <div className="relative">
      <button ref={button} type="button" className="dial-chip glass" data-quiet aria-expanded={open} aria-controls="sky-dial" onClick={() => setOpen((o) => !o)}>
        <Face size={20} strokeWidth={2.4} aria-hidden />
        <span>{m.short}</span>
        {s.live && s.monthIsNow && <span className="tabular-nums">{Math.round(s.live.temp)}°</span>}
        <span className="sr-only">Change the month and weather</span>
      </button>
      <div ref={box} id="sky-dial" className="dial" data-open={open} data-quiet={open || undefined} role="dialog" aria-label="Month and weather" inert={!open}>
        <button type="button" className="dial-x" onClick={() => { setOpen(false); button.current?.focus(); }} aria-label="Close"><X size={20} strokeWidth={2.4} /></button>
        <div
          ref={ring}
          className="dial-ring"
          style={{ background: RING }}
          onPointerDown={(e) => { if ((e.target as HTMLElement).closest(".dial-mid")) return; e.currentTarget.setPointerCapture(e.pointerId); turn(e); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) turn(e); }}
          role="radiogroup"
          aria-label="Month"
        >
          <i className="dial-hand" style={{ rotate: `${(s.month - 1) * 30}deg` }} aria-hidden />
          {MONTHS.map((k) => {
            const a = ((k.n - 1) / 12) * Math.PI * 2;
            return (
              <button
                key={k.n}
                type="button"
                role="radio"
                aria-checked={k.n === s.month}
                aria-label={`${k.name}: ${k.says}`}
                tabIndex={k.n === s.month ? 0 : -1}
                style={{ left: `${(50 + Math.sin(a) * 41).toFixed(3)}%`, top: `${(50 - Math.cos(a) * 41).toFixed(3)}%` }}
                onClick={() => s.setMonth(k.n)}
                onKeyDown={(e) => {
                  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
                  if (!step) return;
                  e.preventDefault();
                  s.setMonth(((k.n - 1 + step + 12) % 12) + 1);
                  (e.currentTarget.parentElement!.querySelectorAll("[role=radio]")[(k.n - 1 + step + 12) % 12] as HTMLElement).focus();
                }}
              >
                {k.short}
              </button>
            );
          })}
          <div className="dial-mid" aria-live="polite">
            <b className="head">{m.name}</b>
            <span>{m.says}</span>
          </div>
        </div>
        <p className="dial-live">
          {s.live ? (
            <>
              <b>{Math.round(s.live.temp)}°, {WORDS[s.live.weather]}</b> in {s.live.place === "New Delhi" ? "New Delhi" : "your area"} right now
            </>
          ) : s.liveState === "loading" ? "Checking the weather in New Delhi" : "Live weather isn't available, so this is the usual one for the month."}
        </p>
        <div className="dial-kinds" role="radiogroup" aria-label="Weather">
          {KINDS.map((k) => (
            <button key={k.id} type="button" role="radio" aria-checked={s.weather === k.id} onClick={() => s.setWeather(k.id)}>
              <k.icon size={21} strokeWidth={2.2} aria-hidden />
              {k.name}
            </button>
          ))}
        </div>
        <div className="dial-more">
          <button type="button" onClick={() => { s.setMonth("now"); s.setWeather("live"); loadWeather(); }} disabled={s.monthIsNow && s.weather === "live"}><RotateCcw size={18} strokeWidth={2.3} aria-hidden /> Back to today</button>
          <button type="button" onClick={locate} disabled={asking === "wait"}><LocateFixed size={18} strokeWidth={2.3} aria-hidden /> {asking === "wait" ? "Asking" : asking === "no" ? "Location is off" : "Use my weather"}</button>
          <button type="button" aria-pressed={!s.motion} onClick={() => s.setMotion(!s.motion)}>{s.motion ? <Pause size={18} strokeWidth={2.3} aria-hidden /> : <Play size={18} strokeWidth={2.3} aria-hidden />} {s.motion ? "Pause motion" : "Play motion"}</button>
        </div>
      </div>
    </div>
  );
}
