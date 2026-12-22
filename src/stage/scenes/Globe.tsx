import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { projects, type ToyId } from "@/content/projects";
import { clamp, damp, lerp, mod, seeded, smooth } from "@/lib/base";
import { HIMANSHU_DEVA } from "@/lib/devanagari";
import { letterPath, letters, LINE_H, LINE_W, nameLive } from "@/lib/name";
import { monthOf } from "@/sky/months";
import { sprites } from "@/sky/sprites";
import { useSky } from "@/sky/store";
import { lazy, type Live } from "../act";
import { frame } from "../frame";
import { ball, build, C, cyl, fromPath, lathe, rbox, ring, type Part } from "../kit";
import { dusted, mat, sign } from "../materials";
import { Robot, type RobotHandle } from "../robot";
import type { Slot } from "../slots";
import { toys } from "../toys";
import { busBody, pine, wheel } from "../toys/a";
import { shadowTexture } from "./ToyScene";

const lite = typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches;
type V3 = [number, number, number];

/* ---------- The hill: three terraces, like a cake ---------- */
const T1 = -0.47;
const T2 = -0.2;
const T3 = 0.05;
const heightAt = (r: number) =>
  r < 0.24 ? T3 : r < 0.29 ? lerp(T3, T2, (r - 0.24) / 0.05) : r < 0.5 ? T2 : r < 0.55 ? lerp(T2, T1, (r - 0.5) / 0.05) : T1;

const hill = lazy(() => {
  const step = (r: number, top: number, bottom: number): [number, number][] => [
    [r - 0.03, top], [r - 0.012, top - 0.003], [r, top - 0.014], [r + 0.006, top - 0.032], [r + 0.012, bottom + 0.04], [r + 0.024, bottom + 0.012], [r + 0.045, bottom],
  ];
  const band = (pts: [number, number][], c: string) => ({ g: lathe(pts, 72), c });
  return build([
    band([[0.768, T1 - 0.17], [0.836, T1 - 0.06], [0.856, T1 - 0.018], [0.848, T1 - 0.004], [0.834, T1], [0.56, T1]], "#0C9A52"),
    band([[0.57, T1], ...step(0.51, T2, T1).reverse(), [0.3, T2]], "#5A2FEA"),
    band([[0.31, T2], ...step(0.245, T3, T2).reverse(), [0.0001, T3 + 0.006]], "#EE2486"),
  ]);
});
const hillMat = dusted(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 1.15, 9);
const ROAD = 0.785;
const roadGeo = lazy(() => {
  const g = new THREE.RingGeometry(ROAD - 0.05, ROAD + 0.05, 96, 1);
  g.rotateX(-Math.PI / 2);
  const parts: Part[] = [{ g, c: "#1C1763", p: [0, T1 + 0.003, 0] }];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    parts.push({ g: rbox(0.045, 0.003, 0.008, 0.001, 1), c: "#FFFFFF", p: [Math.sin(a) * ROAD, T1 + 0.005, Math.cos(a) * ROAD], r: [0, a, 0] });
  }
  return build(parts);
});
/** A stone gate for the top, after India Gate in Delhi. */
const gate = lazy(() => {
  const s = "#FFE3BE";
  const arch = new THREE.TorusGeometry(0.062, 0.016, 8, 20, Math.PI);
  return build([
    { g: rbox(0.08, 0.2, 0.09, 0.008, 2), c: s, p: [-0.1, 0.1, 0] },
    { g: rbox(0.08, 0.2, 0.09, 0.008, 2), c: s, p: [0.1, 0.1, 0] },
    { g: rbox(0.29, 0.07, 0.1, 0.008, 2), c: s, p: [0, 0.29, 0] },
    { g: arch, c: "#FFC98F", p: [0, 0.2, 0.034], s: [1, 1, 0.8] },
    { g: arch, c: "#FFC98F", p: [0, 0.2, -0.034], s: [1, 1, 0.8] },
    { g: rbox(0.12, 0.06, 0.07, 0.004, 1), c: s, p: [0, 0.25, 0] },
    { g: rbox(0.31, 0.018, 0.12, 0.006, 2), c: "#FFD3A0", p: [0, 0.33, 0] },
    { g: rbox(0.24, 0.034, 0.09, 0.008, 2), c: s, p: [0, 0.355, 0] },
    { g: rbox(0.13, 0.022, 0.07, 0.006, 2), c: "#FFD3A0", p: [0, 0.383, 0] },
  ]);
});
const gateSign = lazy(() => new THREE.MeshBasicMaterial({ map: sign("INDIA", { w: 200, h: 40, fg: "#A85F2B", size: 34, weight: 800 }), transparent: true, polygonOffset: true, polygonOffsetFactor: -1 }));
const lampPosts = lazy(() => {
  const posts: Part[] = [];
  const glow: Part[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.33;
    const x = Math.sin(a) * 0.705;
    const z = Math.cos(a) * 0.705;
    posts.push({ g: cyl(0.0055, 0.11, 8, 0.002), c: C.ink, p: [x, T1 + 0.055, z] });
    posts.push({ g: lathe([[0.0001, 0.014], [0.006, 0.012], [0.019, 0.001], [0.018, -0.002], [0.0001, -0.001]], 16), c: C.ink, p: [x, T1 + 0.133, z] });
    glow.push({ g: ball(0.0155, 18, 14), c: C.gold, p: [x, T1 + 0.12, z] });
  }
  return { posts: build(posts), glow: build(glow), at: glow.map((g) => g.p!) };
});
const trees = lazy(() => {
  const r = seeded(11);
  const out: { p: V3; s: number; y: number }[] = [];
  const put = (rad: number, a: number, s: number) => out.push({ p: [Math.sin(a) * rad, heightAt(rad) - 0.004, Math.cos(a) * rad], s: s * (0.85 + r() * 0.4), y: r() * 6 });
  for (let i = 0; i < 10; i++) put(0.5 + 0.03 * r() + 0.045, (i / 10) * Math.PI * 2 + 0.31, 0.12);
  for (let i = 0; i < 6; i++) put(0.32, (i / 6) * Math.PI * 2 + 0.52, 0.13);
  for (let i = 0; i < 4; i++) put(0.19, (i / 4) * Math.PI * 2 + 0.8, 0.14);
  return out;
});

/* ---------- Where every toy stands ---------- */
const LOWER: ToyId[] = ["rice", "ledger", "camera", "people", "stamp", "coins", "machine", "cricket", "package", "notes"];
const UPPER: ToyId[] = ["knight", "books", "spools", "ship", "clapper", "bag"];
const SCALE = 0.14;
type Place = { toy: ToyId; slug: string; name: string; a: number; r: number; y: number; s: number };
const slugOf = (t: ToyId) => projects.find((p) => p.toy === t)!;
export const PLACES: Place[] = [
  ...LOWER.map((toy, i) => ({ toy, slug: slugOf(toy).slug, name: slugOf(toy).name, a: (i / LOWER.length) * Math.PI * 2, r: 0.645, y: T1 + 0.97 * SCALE, s: SCALE })),
  ...UPPER.map((toy, i) => ({ toy, slug: slugOf(toy).slug, name: slugOf(toy).name, a: (i / UPPER.length) * Math.PI * 2 + 0.25, r: 0.395, y: T2 + 0.97 * SCALE * 0.92, s: SCALE * 0.92 })),
];
const BUS = slugOf("bus");

/* ---------- Stand with the name in Devanagari ---------- */
const BAND = 0.83;
/** Gold leaf: brighter at the top, with a band of light that slides across. */
const lettering = lazy(
  () =>
    new THREE.ShaderMaterial({
      vertexColors: true,
      uniforms: { uSheen: { value: 0 } },
      vertexShader: "varying vec3 vP; varying float vF; void main(){ vP = position; vF = color.r; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `
varying vec3 vP; varying float vF; uniform float uSheen;
void main(){
  float y = clamp((vP.y+1.05)/.33,0.,1.); float a = atan(vP.x,vP.z);
  vec3 gold = mix(vec3(1.,.55,.13), vec3(1.,.80,.36), smoothstep(0.,.5,y)); gold = mix(gold, vec3(1.,.95,.76), smoothstep(.45,1.,y));
  gold += vec3(.5,.5,.45)*exp(-pow((a+y*.16-uSheen)/.075,2.));
  gl_FragColor = vec4(mix(vec3(.05,.02,.36), min(gold,1.), step(.5,vF)), 1.);
}`,
    }),
);
/** A lamp's bulb: white-hot in the middle, amber at the edge. */
const bulb = lazy(
  () =>
    new THREE.ShaderMaterial({
      vertexShader: "varying vec3 vN; void main(){ vN = normalMatrix*normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "varying vec3 vN; void main(){ float f = pow(clamp(normalize(vN).z,0.,1.),1.6); gl_FragColor = vec4(mix(vec3(1.,.50,.10), vec3(1.,.93,.80), f), 1.); }",
    }),
);
const stand = lazy(() => {
  const k = 0.9 / HIMANSHU_DEVA.width;
  const g = new THREE.ExtrudeGeometry(fromPath(HIMANSHU_DEVA.d, k), { depth: 0.026, bevelEnabled: true, bevelSize: 0.0045, bevelOffset: -0.0045, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 7 });
  g.center();
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) / BAND;
    const r = BAND + 0.016 + p.getZ(i);
    p.setXYZ(i, Math.sin(a) * r, p.getY(i), Math.cos(a) * r);
    const nx = n.getX(i);
    const nz = n.getZ(i);
    n.setXYZ(i, nx * Math.cos(a) + nz * Math.sin(a), n.getY(i), nz * Math.cos(a) - nx * Math.sin(a));
  }
  // Bright faces on dark sides, so the thin gaps between the letters stay readable.
  const text = build([{ g, c: C.white, p: [0, -0.888, 0] }]);
  const side = new THREE.Color("#000000");
  const col = text.getAttribute("color");
  const tn = text.getAttribute("normal");
  const tp = text.getAttribute("position");
  for (let i = 0; i < col.count; i++) {
    const a = Math.atan2(tp.getX(i), tp.getZ(i));
    if (tn.getX(i) * Math.sin(a) + tn.getZ(i) * Math.cos(a) < 0.8) col.setXYZ(i, side.r, side.g, side.b);
  }
  return {
    body: build([{ g: lathe([[0.0001, -1.24], [0.93, -1.24], [0.965, -1.22], [0.965, -1.17], [0.93, -1.14], [0.86, -1.11], [BAND, -1.07], [BAND, -0.72], [0.815, -0.675], [0.77, -0.65], [0.0001, -0.65]], 96), c: "#1B0FC8" }]),
    rings: build([
      { g: ring(0.792, 0.026, Math.PI * 2, 16, 120), c: C.white, p: [0, -0.655, 0], r: [Math.PI / 2, 0, 0] },
      { g: ring(0.862, 0.018, Math.PI * 2, 14, 120), c: C.white, p: [0, -1.105, 0], r: [Math.PI / 2, 0, 0] },
      { g: ring(0.962, 0.012, Math.PI * 2, 12, 120), c: C.white, p: [0, -1.225, 0], r: [Math.PI / 2, 0, 0] },
    ]),
    text,
  };
});

/* ---------- Glass ---------- */
const backMat = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    transparent: true,
    uniforms: {
      uSky: { value: monthOf(useSky.getState().month).sky.map((c) => new THREE.Color(c)) },
      uName: { value: null },
      uInk: { value: new THREE.Color("#1D2BFF") },
      uRect: { value: new THREE.Vector4() },
      uC: { value: new THREE.Vector3() },
      uPage: { value: new THREE.Vector3() },
      uNameOn: { value: 1 },
      uFade: { value: 1 },
      uGlow: { value: new THREE.Color("#000") },
    },
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `
varying vec3 vP; uniform vec3 uSky[4]; uniform sampler2D uName; uniform vec3 uInk; uniform vec4 uRect; uniform vec3 uC; uniform vec3 uPage; uniform float uNameOn; uniform float uFade; uniform vec3 uGlow;
vec4 word(vec2 q){ vec2 uv = (q - uRect.xy) / uRect.zw; if (uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return vec4(0.); return texture2D(uName, vec2(uv.x, 1.-uv.y)); }
void main(){
  float y = clamp(vP.y*.62+.5, 0., 1.);
  vec3 c = y<.33 ? mix(uSky[3],uSky[2],y*3.) : y<.66 ? mix(uSky[2],uSky[1],(y-.33)*3.) : mix(uSky[1],uSky[0],(y-.66)*3.);
  if (uNameOn > .001) {
    vec2 px = vec2(gl_FragCoord.x/uPage.z, uPage.y - gl_FragCoord.y/uPage.z + uPage.x);
    vec2 p = (px - uC.xy)/uC.z; float r2 = dot(p,p);
    vec3 k = vec3(.616,.62,.624) + vec3(.60,.62,.64)*r2*r2*r2;
    vec4 a = word(uC.xy + p*k.r*uC.z), b = word(uC.xy + p*k.g*uC.z), d = word(uC.xy + p*k.b*uC.z);
    vec3 al = vec3(a.a,b.a,d.a)*uNameOn;
    vec3 tint = vec3(a.r,b.g,d.b);
    c = mix(c, tint*(.62+.38*smoothstep(1.,.35,r2)), al);
  }
  c *= 1. + .35*smoothstep(.1,1.,vP.y);
  // The horizon glows behind the hill, so the toys stand out against it.
  c += uGlow * .85*exp(-pow((vP.y+.36)/.34,2.));
  gl_FragColor = vec4(c, uFade);
  #include <colorspace_fragment>
}`,
  });
const glassMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uOn: { value: 1 }, uT: { value: 0 }, uTilt: { value: new THREE.Vector2() } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 m = modelViewMatrix*vec4(position,1.); vN = normalMatrix*normal; vV = -m.xyz; gl_Position = projectionMatrix*m; }",
    fragmentShader: `
varying vec3 vN; varying vec3 vV; uniform float uOn; uniform float uT; uniform vec2 uTilt;
float arc(vec2 n, float a0, float half_, float r0, float w){ float a = atan(n.y,n.x)-a0; a = mod(a+3.14159,6.28318)-3.14159; float r = length(n); float e = 1.-smoothstep(half_*.55,half_,abs(a)); return e*(1.-smoothstep(w*.55,w,abs(r-r0))); }
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(vV); float nv = clamp(dot(N,V),0.,1.);
  vec3 X = normalize(cross(vec3(0.,1.,0.),V)); vec3 Y = cross(V,X); vec2 n = vec2(dot(N,X),dot(N,Y));
  float f = pow(1.-nv,3.1);
  vec2 h = n - uTilt*.05;
  float a = atan(n.y,n.x);
  float w = .5+.5*cos(a*2. + 1.1 + f*3.2 + uT*.12);
  vec3 rim = mix(vec3(.16,.78,1.), vec3(1.,.20,.72), w); rim = mix(rim, vec3(.52,.36,1.), .35*(1.-abs(w*2.-1.))); rim = mix(rim, vec3(1.), .16+.34*pow(f,3.));
  float hi = arc(h,2.36,.52,.80,.062) + .55*arc(h,2.36,.20,.67,.022) + .6*arc(h,-.82,.34,.86,.03) + .9*arc(h,1.55,.05,.80,.05);
  // Less haze low down, where the glass meets the stand.
  f *= mix(.3, 1., smoothstep(-.80,-.30,n.y));
  float al = clamp(f*.9 + hi*.9 + .02, 0., 1.)*uOn;
  vec3 c = mix(rim, vec3(1.), clamp(hi,0.,1.));
  gl_FragColor = vec4(c, al);
}`,
  });

/** The name, redrawn for the glass whenever its letters move. */
function useNameTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 512;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    let seen = 0;
    let ink = "";
    return {
      t,
      draw(gap: number, colour: string, far: string, cap: number, capColour: string) {
        if (seen === nameLive.version && ink === colour) return;
        seen = nameLive.version;
        ink = colour;
        const g = c.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, 2048, 512);
        const total = LINE_H * 2 + gap;
        letters.forEach((line, li) =>
          line.forEach((l, i) => {
            const p = new Path2D(letterPath(l.ch, nameLive.levels[li][i], l.x, l.scale));
            const y = li * (LINE_H + gap);
            g.setTransform(2048 / LINE_W, 0, 0, 512 / total, 0, 0);
            if (cap > 0.2) {
              g.translate(0, y - 46 * cap);
              g.fillStyle = capColour;
              g.fill(p);
              g.translate(0, 46 * cap - y);
            }
            g.translate(0, y);
            const { x, y: ly, r } = nameLive.light;
            const lit = g.createRadialGradient(x, ly - y, 0, x, ly - y, r);
            const tone = (k: number, to: string) => new THREE.Color(colour).lerp(new THREE.Color(to), k).getStyle();
            lit.addColorStop(0, tone(0.14, "#ffffff"));
            lit.addColorStop(0.3, colour);
            lit.addColorStop(1, far);
            g.fillStyle = lit;
            g.fill(p);
          }),
        );
        t.needsUpdate = true;
      },
    };
  }, []);
}

/* ---------- What falls inside ---------- */
function Flurry({ slot, stir, count }: { slot: Slot; stir: React.RefObject<{ v: number; spin: number }>; count: number }) {
  const month = useSky((s) => s.month);
  const { geo, m, vel } = useMemo(() => {
    const r = seeded(5);
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = r() * 6.28;
      const d = Math.sqrt(r()) * 0.9;
      pos.set([Math.sin(a) * d, -0.4 + r() * 1.3, Math.cos(a) * d], i * 3);
      sz[i] = 0.5 + r() ** 2 * 1.3;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aS", new THREE.BufferAttribute(sz, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uPx: { value: 1000 }, uMap: { value: null }, uSize: { value: 0.02 }, uA: { value: 1 } },
      vertexShader:
        "attribute float aS; uniform float uPx; uniform float uSize; varying float vA; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; float d = -mv.z; gl_PointSize = clamp(aS*uSize*uPx/max(d,.01),1.,72.); vA = smoothstep(.10,.30,d); }",
      fragmentShader: "uniform sampler2D uMap; uniform float uA; varying float vA; void main(){ vec4 c = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(c.rgb, c.a*vA*uA); if (gl_FragColor.a < .01) discard;\n#include <colorspace_fragment>\n}",
    });
    return { geo, m, vel };
  }, [count]);
  useEffect(() => {
    const f = monthOf(month).fall;
    const round = ["snow", "frost", "dust", "rain"].includes(f);
    const make = (sprites as Record<string, (() => { c: HTMLCanvasElement }[]) | undefined>)[f === "kites" ? "kite" : f === "lamps" ? "ember" : f];
    const list = round || !make ? sprites.grain() : make();
    const t = new THREE.CanvasTexture(list[0].c);
    t.colorSpace = THREE.SRGBColorSpace;
    m.uniforms.uMap.value = t;
    m.uniforms.uSize.value = round ? 0.019 : 0.04;
    return () => t.dispose();
  }, [month, m]);
  useFrame((s, d) => {
    if (slot.live.visible === false) return;
    const dt = useSky.getState().motion ? Math.min(d, 0.05) : 0;
    const cam = s.camera as THREE.PerspectiveCamera;
    m.uniforms.uPx.value = (slot.el.clientHeight * frame.dpr) / (2 * Math.tan((cam.fov * Math.PI) / 360));
    if (!dt) return;
    const p = geo.getAttribute("position") as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    const st = stir.current;
    st.v = Math.max(0, st.v - dt * 0.42 * (0.3 + st.v));
    st.spin *= Math.exp(-dt * 0.8);
    const t = useSky.getState().motion ? s.clock.elapsedTime : 2;
    const w = st.v;
    const drag = 1 - Math.exp(-dt * 3.4);
    for (let i = 0; i < a.length; i += 3) {
      const x = a[i];
      const y = a[i + 1];
      const z = a[i + 2];
      const n = Math.sin(t * 0.9 + i * 1.7);
      const n2 = Math.cos(t * 0.7 + i * 2.3);
      const swirl = st.spin * 0.9 + w * 0.55;
      const gx = z * swirl + n * (0.018 + w * 0.36);
      const gz = -x * swirl + n2 * (0.018 + w * 0.36);
      const gy = -0.055 - (i % 7) * 0.006 + w * (0.62 * Math.sin(i * 0.77 + t * 1.3) + 0.24);
      vel[i] += (gx - vel[i]) * drag;
      vel[i + 1] += (gy - vel[i + 1]) * drag;
      vel[i + 2] += (gz - vel[i + 2]) * drag;
      a[i] = x + vel[i] * dt;
      a[i + 1] = y + vel[i + 1] * dt;
      a[i + 2] = z + vel[i + 2] * dt;
      const q = Math.hypot(a[i], a[i + 1], a[i + 2]);
      if (q > 0.965) {
        const k = 0.965 / q;
        a[i] *= k;
        a[i + 1] *= k;
        a[i + 2] *= k;
      }
      const rr = Math.hypot(a[i], a[i + 2]);
      if (a[i + 1] < heightAt(rr)) {
        const ang = Math.random() * 6.28;
        const d2 = Math.sqrt(Math.random()) * 0.88;
        a[i] = Math.sin(ang) * d2;
        a[i + 2] = Math.cos(ang) * d2;
        a[i + 1] = Math.sqrt(Math.max(0.02, 0.93 - d2 * d2)) * (0.86 + Math.random() * 0.14);
        vel[i] = vel[i + 1] = vel[i + 2] = 0;
      }
    }
    p.needsUpdate = true;
  });
  return <points geometry={geo} material={m} frustumCulled={false} renderOrder={5} />;
}

/* ---------- Camera path through the hill ---------- */
type Key = { at: number; a: number; r: number; y: number; tr: number; ty: number; fov: number };
const PATH: Key[] = [
  { at: 0.24, a: 0, r: 1.3, y: -0.2, tr: 0.45, ty: -0.33, fov: 44 },
  { at: 0.34, a: 0.42, r: 1.2, y: -0.26, tr: 0.5, ty: -0.35, fov: 43 },
  { at: 0.58, a: 3.0, r: 1.2, y: -0.24, tr: 0.5, ty: -0.34, fov: 43 },
  { at: 0.68, a: 4.1, r: 0.98, y: 0.03, tr: 0.28, ty: -0.08, fov: 45 },
  { at: 0.8, a: 5.5, r: 0.86, y: 0.17, tr: 0.02, ty: 0.16, fov: 47 },
  { at: 0.88, a: 6.1, r: 0.8, y: 0.2, tr: 0, ty: 0.24, fov: 48 },
  { at: 0.97, a: 6.28, r: 0.74, y: 0.24, tr: 0, ty: 1.5, fov: 50 },
  { at: 1.01, a: 6.28, r: 0.74, y: 0.24, tr: 0, ty: 1.7, fov: 50 },
];
const at = { a: 0, r: 0, y: 0, tr: 0, ty: 0, fov: 0 };
function along(p: number) {
  let i = 0;
  while (i < PATH.length - 2 && p > PATH[i + 1].at) i++;
  const k0 = PATH[Math.max(0, i - 1)];
  const k1 = PATH[i];
  const k2 = PATH[i + 1];
  const k3 = PATH[Math.min(PATH.length - 1, i + 2)];
  const t = clamp((p - k1.at) / (k2.at - k1.at));
  const h = k2.at - k1.at;
  for (const key of ["a", "r", "y", "tr", "ty", "fov"] as const) {
    const m1 = i === 0 ? 0 : ((k2[key] - k0[key]) / (k2.at - k0.at)) * h;
    const m2 = k3 === k2 ? 0 : ((k3[key] - k1[key]) / (k3.at - k1.at)) * h;
    const t2 = t * t;
    const t3 = t2 * t;
    at[key] = (2 * t3 - 3 * t2 + 1) * k1[key] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * k2[key] + (t3 - t2) * m2;
  }
  return at;
}

/** How many lamps shine for real at once. */
const LIT = lite ? 3 : 5;

export type Spot = { slug: string; x: number; y: number; near: number; front: boolean };

export function Globe({ slot }: { slot: Slot }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [shown, setShown] = useState(0);
  const world = useRef<THREE.Group>(null);
  const whole = useRef<THREE.Group>(null);
  const bus = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Mesh | null)[]>([]);
  const bot = useRef<THREE.Group>(null);
  const handle = useRef<RobotHandle>(null);
  const toyRefs = useRef<(THREE.Group | null)[]>([]);
  const outside = useRef<THREE.Group>(null);
  const stir = useRef({ v: 0.25, spin: 0 });
  const st = useRef({ spin: 0, vel: 0, bus: 0.3, focus: "", waved: 0, tilt: 0, d: 6, vx: 0, vy: 0 });
  const name = useNameTexture();
  const back = useMemo(() => backMat(), []);
  const glass = useMemo(() => glassMat(), []);
  const lives = useMemo(() => PLACES.map(() => ({ act: false, get visible() { return slot.live.visible; } }) as Live), [slot]);
  const halo = useMemo(() => new THREE.MeshBasicMaterial({ map: shadowTexture(), color: "#5236FF", transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  const floor = useMemo(() => new THREE.MeshBasicMaterial({ map: shadowTexture(), color: "#7A2BFF", transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  const lampGlow = useMemo(() => {
    const m = new THREE.SpriteMaterial({ map: shadowTexture(), color: "#FF7D1E", transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending });
    // Pulled a little toward the camera, so the glow lies over its own bulb.
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("gl_Position = projectionMatrix * mvPosition;", "mvPosition.xyz -= normalize(mvPosition.xyz) * 0.03; gl_Position = projectionMatrix * mvPosition;"); };
    return m;
  }, []);
  const lit = useRef<(THREE.PointLight | null)[]>([]);
  const v = useMemo(() => new THREE.Vector3(), []);
  const sky = useMemo(() => new THREE.Color(), []);

  // Toys arrive one by one, so the page never freezes while they are built.
  useEffect(() => {
    if (shown > PLACES.length) return;
    const id = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 30 : 45);
    return () => clearTimeout(id);
  }, [shown]);
  useEffect(() => {
    slot.live.shake = () => {
      stir.current.v = Math.min(1.5, stir.current.v + 0.95);
      stir.current.spin += 0.9;
      st.current.tilt = 1;
      handle.current?.play("Jump", "Idle");
    };
  }, [slot]);

  useFrame((s, delta) => {
    const l = slot.live;
    if (l.visible === false) return;
    s.scene.environmentIntensity = 0.42;
    const o = st.current;
    const dt = Math.min(delta, 0.05);
    const sk = useSky.getState();
    const still = !sk.motion;
    const m = monthOf(sk.month);
    const t = still ? 2 : s.clock.elapsedTime;
    const p = clamp(l.progress);
    const box = slot.el.getBoundingClientRect();
    const spot = (l.spot as HTMLElement | undefined)?.getBoundingClientRect();
    const W = box.width;
    const H = box.height;

    // Spin: dragging pushes it, then it coasts back to a slow turn.
    const drag = (l.dragX as number) ?? 0;
    l.dragX = 0;
    if (drag) {
      o.vel = clamp(drag * 0.42, -9, 9);
      stir.current.v = Math.min(1.2, stir.current.v + Math.abs(drag) * 0.0011);
      stir.current.spin = clamp(stir.current.spin + drag * 0.0014, -1.3, 1.3);
    }
    const idle = still || p > 0.16 ? 0 : 0.075;
    o.vel = damp(o.vel, idle, l.held ? 14 : 1.5, dt);
    if (l.held) o.vel = drag * 0.42;
    o.spin += o.vel * dt;
    // While touring, the hill turns back to its starting angle so the path meets the toys in order.
    const tour = smooth(0.1, 0.26, p);
    if (tour > 0 && !l.held) o.spin = damp(o.spin, Math.round(o.spin / (Math.PI * 2)) * Math.PI * 2, tour * 5, dt);
    world.current!.rotation.y = o.spin;
    o.tilt = Math.max(0, o.tilt - dt * 1.3);
    const shake = Math.sin(o.tilt * 26) * o.tilt * 0.07;
    whole.current!.rotation.z = shake;
    whole.current!.position.x = Math.sin(o.tilt * 31) * o.tilt * 0.03;

    // Camera: outside, placed exactly over the spot in the page; then in through the glass.
    const e = smooth(0.0, 0.24, p);
    const w = along(Math.max(p, 0.24));
    const fov = lerp(26, w.fov, e);
    const rpx = spot ? spot.width / 2 : Math.min(W, H) * 0.3;
    const cx = spot ? spot.left + spot.width / 2 : W / 2;
    const cy = spot ? spot.top + spot.height / 2 : H / 2;
    const d0 = Math.sqrt(((H / 2 / Math.tan((26 * Math.PI) / 360)) / rpx) ** 2 + 1);
    const wide = Math.max(1, 0.86 / Math.max(0.42, W / H));
    const d1 = Math.hypot(w.r * lerp(1, wide, 0.45), w.y);
    const d = Math.exp(lerp(Math.log(d0), Math.log(d1), e));
    o.vx = damp(o.vx, still || l.touch ? 0 : (l.px as number) || 0, 4, dt);
    o.vy = damp(o.vy, still || l.touch ? 0 : (l.py as number) || 0, 4, dt);
    const sway = 1 - e * 0.7;
    const ang = lerp(0, w.a, e) + o.vx * 0.11 * sway;
    const el = lerp(0.15, Math.asin(clamp(w.y / d1, -1, 1)), e) - o.vy * 0.05 * sway;
    camera.position.set(Math.sin(ang) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(ang) * Math.cos(el) * d);
    v.set(Math.sin(ang) * w.tr * e, w.ty * e, Math.cos(ang) * w.tr * e);
    camera.lookAt(v);
    camera.fov = fov;
    camera.near = 0.03;
    camera.far = 40;
    camera.aspect = W / H;
    camera.setViewOffset(W, H, -(cx - box.left - W / 2) * (1 - e), -(cy - box.top - H / 2) * (1 - e), W, H);

    // Glass and what shows through it.
    const inside = smooth(1.75, 1.3, d);
    glass.uniforms.uOn.value = 1 - inside;
    glass.uniforms.uT.value = t;
    glass.uniforms.uTilt.value.set(o.vx, o.vy);
    outside.current!.visible = d > 1.28;
    halo.opacity = 0.9 * (1 - smooth(0.04, 0.16, p));
    const u = back.uniforms;
    m.sky.forEach((c, i) => (u.uSky.value[i] as THREE.Color).lerp(sky.set(c), still ? 1 : 1 - Math.exp(-3 * dt)));
    const ease = still ? 1 : 1 - Math.exp(-3 * dt);
    (u.uGlow.value as THREE.Color).lerp(sky.set(m.far), ease);
    // The light around the globe takes the month's colour too. A fixed violet would grey out warm letters.
    halo.color.lerp(sky, ease);
    floor.color.lerp(sky, ease);
    u.uFade.value = 1 - smooth(0.93, 0.995, p);
    lettering().uniforms.uSheen.value = Math.sin(t * 0.42) * 1.5 + o.vx * 0.5;

    // Nine lamps, but only the ones facing you are real lights. Lamps i and i + LIT share one, and never face you together.
    const posts = lampPosts().at;
    for (let i = 0; i < LIT; i++) {
      let best = -1;
      let which = i;
      for (let k = i; k < posts.length; k += LIT) {
        const c = Math.cos(Math.atan2(posts[k][0], posts[k][2]) + o.spin - ang);
        if (c > best) [best, which] = [c, k];
      }
      const lamp = lit.current[i];
      if (!lamp) continue;
      lamp.position.set(posts[which][0], posts[which][1], posts[which][2]);
      lamp.intensity = 0.06 * smooth(0.05, 0.45, best) * (still ? 1 : 0.94 + 0.06 * Math.sin(t * 7.3 + which * 2.1) * Math.sin(t * 3.1 + which));
    }
    u.uNameOn.value = 1 - smooth(0.03, 0.12, p);
    const [b1, b2] = nameLive.boxes;
    if (b1 && b2 && u.uNameOn.value > 0) {
      const r1 = b1.getBoundingClientRect();
      const r2 = b2.getBoundingClientRect();
      const gap = ((r2.top - r1.bottom) / r1.height) * LINE_H;
      name.draw(gap, m.name3, m.far, m.cap, m.capColour);
      u.uRect.value.set(r1.left, r1.top, r1.width, r2.bottom - r1.top);
      u.uName.value = name.t;
      u.uC.value.set(cx, cy, rpx * 1.0);
      u.uPage.value.set(frame.top, frame.h, frame.dpr);
    } else u.uNameOn.value = 0;

    // Bus on the ring road.
    if (!still) o.bus += dt * 0.32;
    bus.current!.position.set(Math.sin(o.bus) * ROAD, T1 + 0.066, Math.cos(o.bus) * ROAD);
    bus.current!.rotation.y = o.bus;
    wheels.current.forEach((k) => k && (k.rotation.z = -o.bus * 40));

    // The robot keeps an eye on you.
    const toCam = ang - o.spin;
    const b = bot.current!;
    b.rotation.y = mod(b.rotation.y - toCam + Math.PI, Math.PI * 2) - Math.PI + toCam;
    b.rotation.y = damp(b.rotation.y, toCam, 3, dt);
    b.position.set(Math.sin(toCam) * 0.105, T3 + 0.004, Math.cos(toCam) * 0.105);
    if (handle.current && !still && t > o.waved && (p < 0.05 || p > 0.74)) {
      o.waved = t + (p > 0.74 ? 4 : 7);
      handle.current.play(p > 0.74 ? "Wave" : (["Wave", "ThumbsUp", "Wave", "Dance"] as const)[Math.floor(t / 7) % 4], "Idle");
      if (handle.current.clip === "Dance") setTimeout(() => handle.current?.play("Idle"), 3300);
    }

    // Which toy is being pointed at, or passed on the tour.
    let best = "";
    let score = 1e9;
    const spots: Spot[] = (l.spots as Spot[]) ?? [];
    const px = l.px as number;
    const py = l.py as number;
    const all = PLACES.length + 1;
    for (let i = 0; i < all; i++) {
      const isBus = i === PLACES.length;
      const node = isBus ? bus.current : toyRefs.current[i];
      if (!node) continue;
      const slug = isBus ? BUS.slug : PLACES[i].slug;
      node.getWorldPosition(v);
      const facing = Math.cos(Math.atan2(v.x, v.z) - ang);
      v.y += 0.02;
      v.project(camera);
      const sp = (spots[i] ??= { slug, x: 0, y: 0, near: 0, front: false });
      sp.slug = slug;
      sp.x = (v.x * 0.5 + 0.5) * W;
      sp.y = (-v.y * 0.5 + 0.5) * H;
      sp.front = facing > 0.25 && v.z < 1;
      if (!sp.front) continue;
      const inTour = p > 0.22 && p < 0.79;
      const far = inTour && !l.over ? Math.abs(v.x) * 1.0 + Math.abs(v.y) * 0.6 + (isBus ? 0.5 : 0) : l.over && !l.held ? Math.hypot((sp.x / W) * 2 - 1 - px, (1 - (sp.y / H) * 2 - py) * (H / W)) * (W / 2) / (rpx * lerp(0.2, 1, e)) : 1e9;
      if (far < score && far < (inTour && !l.over ? 0.75 : 1)) {
        score = far;
        best = slug;
      }
    }
    l.spots = spots;
    if (best !== o.focus) {
      o.focus = best;
      l.focus = best;
      PLACES.forEach((q, i) => (lives[i].act = q.slug === best));
    }
    toyRefs.current.forEach((g, i) => {
      if (!g) return;
      const goal = PLACES[i].s * (PLACES[i].slug === best ? 1.14 : 1);
      g.scale.setScalar(still ? goal : damp(g.scale.x, goal, 7, dt));
    });
  });

  const { body, rings, text } = stand();
  const lamps = lampPosts();
  return (
    <>
      <hemisphereLight args={["#8c9dff", "#1d1280", 0.55]} />
      <directionalLight position={[1.4, 3, 2.2]} intensity={1.6} color="#e6ebff" castShadow={!lite} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0008} shadow-normalBias={0.006} shadow-camera-left={-1.05} shadow-camera-right={1.05} shadow-camera-top={1.05} shadow-camera-bottom={-1.05} shadow-camera-near={1} shadow-camera-far={7} />
      <directionalLight position={[-3, 1, -2]} intensity={1.9} color="#1fb6ff" />
      <directionalLight position={[3, 0.7, -2.4]} intensity={1.35} color="#ff2c92" />
      <pointLight position={[0, 0.34, 0.1]} intensity={0.46} distance={1.5} decay={1.6} color="#ffad52" />
      <group ref={whole}>
        <mesh material={back} renderOrder={-10}>
          <sphereGeometry args={[0.996, 64, 48]} />
        </mesh>
        <group ref={world}>
          <mesh geometry={hill()} material={hillMat} receiveShadow castShadow />
          <mesh geometry={roadGeo()} material={mat.clean} receiveShadow />
          <mesh geometry={gate()} material={mat.toy} position={[0, T3, 0]} scale={0.92} castShadow receiveShadow />
          {[1, -1].map((k) => (
            <mesh key={k} position={[0, T3 + 0.267, k * 0.0475]} rotation-y={k > 0 ? 0 : Math.PI} material={gateSign()}>
              <planeGeometry args={[0.18, 0.036]} />
            </mesh>
          ))}
          <mesh geometry={lamps.posts} material={mat.clean} />
          <mesh geometry={lamps.glow} material={bulb()} />
          {Array.from({ length: LIT }, (_, i) => <pointLight key={i} ref={(l) => { lit.current[i] = l; }} intensity={0} distance={0.75} decay={1.55} color="#ff9a38" />)}
          {lamps.at.map((q, i) => (
            <sprite key={i} position={q} scale={0.27} material={lampGlow} />
          ))}
          {trees().map((q, i) => (
            <mesh key={i} geometry={pine()} material={mat.toy} position={q.p} scale={q.s} rotation-y={q.y} castShadow receiveShadow />
          ))}
          <group ref={bus} scale={0.088}>
            <mesh geometry={busBody()} material={mat.toy} castShadow />
            {[[-0.66, 0.4], [0.62, 0.4], [-0.66, -0.4], [0.62, -0.4]].map(([x, z], i) => (
              <mesh key={i} ref={(k) => { wheels.current[i] = k; }} geometry={wheel()} material={mat.clean} position={[x, -0.45, z]} />
            ))}
          </group>
          <group ref={bot} position={[0, T3, 0.1]}>
            <Robot handle={handle} scale={0.235} visible={() => slot.live.visible !== false} />
          </group>
          {PLACES.map((q, i) => {
            const Toy = toys[q.toy];
            return (
              i < shown && (
                <group key={q.slug} ref={(g) => { toyRefs.current[i] = g; }} position={[Math.sin(q.a) * q.r, q.y, Math.cos(q.a) * q.r]} rotation-y={q.a} scale={0.001}>
                  <Toy live={lives[i]} />
                </group>
              )
            );
          })}
          <Flurry slot={slot} stir={stir} count={lite ? 420 : 760} />
        </group>
        <mesh material={glass} renderOrder={20}>
          <sphereGeometry args={[1, 80, 56]} />
        </mesh>
        <group ref={outside}>
          <mesh geometry={body} material={mat.lacquer} />
          <mesh geometry={rings} material={mat.brass} />
          <mesh geometry={text} material={lettering()} />
          <mesh position={[0, -1.26, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.1, 2.2, 1]} material={floor} renderOrder={-12}>
            <planeGeometry />
          </mesh>
          <mesh position={[0, 0.02, -1.2]} scale={3.3} material={halo} renderOrder={-13}>
            <planeGeometry />
          </mesh>
        </group>
      </group>
    </>
  );
}
