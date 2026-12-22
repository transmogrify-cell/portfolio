"use client";
import { ArrowUpRight, Check, Copy, FileText } from "lucide-react";
import { useRef, useState } from "react";
import { BrandIcon } from "@/components/Icon";
import { Magnet } from "@/components/Magnet";
import { profile, socials } from "@/content/profile";
import { asset } from "@/lib/base";
import { useHover } from "@/stage/hover";
import { SlotBox } from "@/stage/SlotBox";
import type { SlotLive } from "@/stage/slots";

export function Contact() {
  const live = useRef<SlotLive>(null);
  const hover = useHover(live);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [user, host] = profile.email.split("@");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("yes");
      (live.current?.send as (() => void) | undefined)?.();
    } catch {
      setCopied("no");
    }
    setTimeout(() => setCopied(""), 2600);
  };
  return (
    <section id="contact" className="wrap contact" aria-labelledby="contact-h">
      <div className="contact-text" data-quiet>
        <h2 id="contact-h" className="head big">Post me a letter.</h2>
        <p className="contact-line">{profile.lookingFor} Email is the fastest way to reach me.</p>
        <a className="contact-mail head" href={`mailto:${profile.email}`} data-cursor="Write">{user}<wbr />@{host}</a>
        <div className="contact-row">
          <Magnet>
            <button type="button" className="btn btn-main" onClick={copy}>
              {copied === "yes" ? <Check size={20} strokeWidth={2.6} aria-hidden /> : <Copy size={19} strokeWidth={2.4} aria-hidden />}
              <span aria-live="polite">{copied === "yes" ? "Copied" : copied === "no" ? "Couldn't copy" : "Copy the address"}</span>
            </button>
          </Magnet>
          <Magnet>
            <a className="btn btn-glass" href={asset(profile.resume)} target="_blank" rel="noreferrer"><FileText size={19} strokeWidth={2.4} aria-hidden /> Resume, PDF</a>
          </Magnet>
        </div>
        <ul className="contact-links">
          {socials.map((s) => (
            <li key={s.id}>
              <a href={s.href} target="_blank" rel="noreferrer me">
                <BrandIcon name={s.id} size={26} />
                <span><b>{s.name}</b>{s.handle}</span>
                <ArrowUpRight size={22} strokeWidth={2.4} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="contact-box" {...hover}>
        <SlotBox kind="post" className="absolute inset-[-4%_-8%]" live={live} />
      </div>
    </section>
  );
}
