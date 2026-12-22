import * as THREE from "three";
import type { Month } from "@/sky/months";

/**
 * Every toy shares these few materials. The cap uniforms dust upward-facing
 * surfaces with whatever is falling this month: snow in December, petals in May.
 */
const cap = {
  uCap: { value: 1 },
  uCapColour: { value: new THREE.Color("#ffffff") },
  uHoli: { value: 0 },
};
const goal = { cap: 1, colour: new THREE.Color("#ffffff"), holi: 0, month: 0 };

export function tickMaterials(m: Month, dt: number) {
  if (goal.month !== m.n) {
    goal.month = m.n;
    goal.cap = m.cap;
    goal.colour.set(m.capColour);
    goal.holi = m.fall === "gulal" ? 1 : 0;
  }
  const k = 1 - Math.exp(-2.2 * Math.min(dt, 0.05));
  cap.uCap.value += (goal.cap - cap.uCap.value) * k;
  cap.uCapColour.value.lerp(goal.colour, k);
  cap.uHoli.value += (goal.holi - cap.uHoli.value) * k;
}

export function dusted<T extends THREE.MeshStandardMaterial>(m: T, amount = 1, scale = 3): T {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, cap);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCapN; varying vec3 vCapP;")
      .replace("#include <defaultnormal_vertex>", "#include <defaultnormal_vertex>\nvCapN = inverseTransformDirection(transformedNormal, viewMatrix); vCapP = position;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vCapN; varying vec3 vCapP; uniform float uCap; uniform vec3 uCapColour; uniform float uHoli; float capMask = 0.;
float cH(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float cN(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(cH(i),cH(i+vec3(1,0,0)),f.x),mix(cH(i+vec3(0,1,0)),cH(i+vec3(1,1,0)),f.x),f.y),mix(mix(cH(i+vec3(0,0,1)),cH(i+vec3(1,0,1)),f.x),mix(cH(i+vec3(0,1,1)),cH(i+vec3(1,1,1)),f.x),f.y),f.z); }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
{ float n = cN(vCapP*${scale.toFixed(2)}) * .6 + cN(vCapP*${(scale * 2.7).toFixed(2)}) * .4;
  float a = uCap * ${amount.toFixed(2)};
  float edge = mix(1.25, .58, a);
  capMask = smoothstep(edge, edge+.16, normalize(vCapN).y + (n-.5)*.62) * smoothstep(.0,.06,a);
  vec3 holi = n<.42 ? vec3(1.,.08,.32) : n<.52 ? vec3(.05,.62,1.) : n<.6 ? vec3(1.,.5,.02) : vec3(.3,.8,.08);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(uCapColour, holi, uHoli), capMask); }`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .92, capMask);");
    // Single flakes catch the light. They fade out when they would be smaller than a pixel.
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{ vec3 gp = vCapP*${(scale * 45).toFixed(1)}; vec3 gw = fwidth(gp); float gh = cH(floor(gp)+7.);
  float tw = .5+.5*sin(gh*90. + dot(vCapN*3.+normalize(vViewPosition)*7., vec3(31.,17.,23.)*gh));
  outgoingLight += uCapColour * capMask * step(.9,gh) * smoothstep(.36,.0,length(fract(gp)-.5)) * pow(tw,5.) * 1.7 * (1.-smoothstep(.3,.9,max(gw.x,max(gw.y,gw.z)))); }
#include <opaque_fragment>`,
    );
    if (s.fragmentShader.includes("#include <lights_physical_fragment>"))
      s.fragmentShader = s.fragmentShader.replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= 1. - capMask;\n#endif");
  };
  m.customProgramCacheKey = () => `cap${amount}-${scale}`;
  return m;
}

const lite = typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches;

/** Glossy toy plastic, coloured per vertex. */
const plastic = (o: THREE.MeshPhysicalMaterialParameters = {}) =>
  lite
    ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0, ...(o as THREE.MeshStandardMaterialParameters) })
    : new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, metalness: 0, clearcoat: 0.75, clearcoatRoughness: 0.2, ...o });

/** Polished brass, painted as a ball. Reflecting the coloured lights would turn it green. */
function brassBall() {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const base = g.createLinearGradient(0, 0, 0, 256);
  for (const [at, colour] of [[0, "#FFF3C9"], [0.2, "#FFD071"], [0.42, "#D98A1C"], [0.6, "#7A3D05"], [0.76, "#A8590B"], [0.9, "#FFC25A"], [1, "#6B3403"]] as const) base.addColorStop(at, colour);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (const [x, y, r, colour] of [[92, 58, 62, "#FFFDF2"], [190, 96, 34, "#FFE9AE"]] as const) {
    const spot = g.createRadialGradient(x, y, 0, x, y, r);
    spot.addColorStop(0, colour);
    spot.addColorStop(1, `${colour}00`);
    g.fillStyle = spot;
    g.fillRect(0, 0, 256, 256);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const mat = {
  toy: dusted(plastic(), 1, 3),
  /** Same plastic without the dusting, for screens, labels and moving parts. */
  clean: plastic(),
  flat: dusted(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, flatShading: true }), 1, 2),
  snow: new THREE.MeshStandardMaterial({ color: "#F1F4FF", roughness: 0.94 }),
  /** Deep enamel under a hard clear coat. */
  lacquer: lite ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.26 }) : new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06 }),
  brass: new THREE.MeshMatcapMaterial({ matcap: brassBall() }),
  ice: new THREE.MeshPhysicalMaterial({ color: "#CFE6FF", roughness: 0.12, metalness: 0, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 1, iridescenceIOR: 1.32, iridescenceThicknessMinimum: 160, iridescenceThicknessMaximum: 520, side: THREE.DoubleSide, depthWrite: true }),
  frost: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.22, transparent: true, opacity: 0.8, clearcoat: 1, clearcoatRoughness: 0.1 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};

/** A picture of text, for signs and labels. */
export function sign(text: string, o: { w: number; h: number; bg?: string; fg: string; size: number; weight?: number; round?: number; border?: string }) {
  const X = 4;
  const c = document.createElement("canvas");
  c.width = o.w * X;
  c.height = o.h * X;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const draw = () => {
    const g = c.getContext("2d")!;
    g.setTransform(X, 0, 0, X, 0, 0);
    g.clearRect(0, 0, o.w, o.h);
    if (o.bg || o.border) {
      g.beginPath();
      const p = o.border ? 5 : 0;
      g.roundRect(p, p, o.w - p * 2, o.h - p * 2, o.round ?? 12);
      if (o.bg) {
        g.fillStyle = o.bg;
        g.fill();
      }
      if (o.border) {
        g.strokeStyle = o.border;
        g.lineWidth = 7;
        g.stroke();
      }
    }
    const family = getComputedStyle(document.body).fontFamily.split(",")[0];
    g.font = `${o.weight ?? 760} ${o.size}px ${family}, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = o.fg;
    g.fillText(text, o.w / 2, o.h / 2 + o.size * 0.05);
    t.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw);
  return t;
}
