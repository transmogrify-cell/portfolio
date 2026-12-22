"use client";
import { useEffect, useRef } from "react";
import { snowfall } from "./engine";
import { delhiMonth, monthOf } from "./months";
import { loadWeather, meltOf, useSky, weatherOf, windOf } from "./store";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

/** The whole page's weather: background, falling layer, mist and lightning. */
export function Sky() {
  const front = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const s = useSky.getState();
    s.setMonth(root.dataset.month ? Number(root.dataset.month) : delhiMonth());
    useSky.setState({ monthIsNow: true });
    const still = root.dataset.motion === "off";
    useSky.setState({ motion: !still });
    try {
      const own = localStorage.getItem("flake");
      if (own) useSky.setState({ flake: JSON.parse(own) });
    } catch {}

    const apply = () => {
      const now = useSky.getState();
      const weather = weatherOf(now);
      root.dataset.weather = weather;
      root.dataset.time = now.live && !now.live.day && now.weather === "live" && now.monthIsNow ? "night" : "day";
      root.style.setProperty("--year", String(Math.round(1979 + meltOf(now) * 71)));
      snowfall.motion(now.motion);
      snowfall.set({ fall: monthOf(now.month).fall, weather, wind: windOf(now), flake: now.flake });
    };
    apply();
    snowfall.mount(front.current!, back.current!);
    const off = useSky.subscribe(apply);

    loadWeather();
    const every = setInterval(() => {
      if (document.visibilityState === "visible") loadWeather();
      if (useSky.getState().monthIsNow && delhiMonth() !== useSky.getState().month) useSky.getState().setMonth("now");
    }, FIFTEEN_MINUTES);
    return () => {
      off();
      clearInterval(every);
      snowfall.unmount();
    };
  }, []);

  return (
    <>
      <div className="sky" aria-hidden>
        <i className="blob blob-1" />
        <i className="blob blob-2" />
        <i className="blob blob-3" />
        <i className="stars stars-1" />
        <i className="stars stars-2" />
      </div>
      <canvas ref={back} className="fall fall-back" aria-hidden />
      <div className="mist" aria-hidden>
        <i />
        <i />
      </div>
      <canvas ref={front} className="fall fall-front" aria-hidden />
      <div className="flash" aria-hidden />
    </>
  );
}

/** Sets month and motion before the first paint, so nothing flickers. */
export const skyBoot = `(function(){var d=document.documentElement;try{d.dataset.month=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",month:"numeric"}).format(new Date())}catch(e){d.dataset.month="12"}var m;try{m=localStorage.getItem("motion")}catch(e){}d.dataset.motion=m||(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on");d.dataset.js="1"})()`;
