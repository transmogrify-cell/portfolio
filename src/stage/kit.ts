import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

export const C = {
  white: "#FFFFFF", cream: "#FFE9CC", ink: "#120F3D", slate: "#443F86", grey: "#A3ACD8", blue: "#1D2BFF", sky: "#2C86FF", cyan: "#08C2F2", mint: "#0FBE73", green: "#0A8745", lime: "#A6EE00",
  yellow: "#FFC400", gold: "#FFA800", orange: "#FF7A10", coral: "#FF3A1C", red: "#EC1035", pink: "#FF2C88", violet: "#6033FF", lav: "#9A7BFF", brown: "#6B3115", wood: "#D8904A", teal: "#00B39B",
} as const;

type V3 = [number, number, number];
export type Part = { g: THREE.BufferGeometry; c: string; p?: V3; r?: V3; s?: V3 | number };

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v = new THREE.Vector3();
const n = new THREE.Vector3();

/** Welds coloured parts into one geometry, so a whole toy costs one draw call. */
export function build(parts: Part[]) {
  const col = new THREE.Color();
  const list = parts.map(({ g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => {
    const k = new THREE.BufferGeometry();
    k.setAttribute("position", g.getAttribute("position").clone());
    k.setAttribute("normal", g.getAttribute("normal").clone());
    const count = k.getAttribute("position").count;
    k.setIndex(g.index ? g.index.clone() : [...Array(count).keys()]);
    const sc: V3 = typeof s === "number" ? [s, s, s] : s;
    k.applyMatrix4(m4.compose(v.set(...p), q.setFromEuler(e.set(...r)), n.set(...sc)));
    col.set(c);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) a.set([col.r, col.g, col.b], i * 3);
    k.setAttribute("color", new THREE.BufferAttribute(a, 3));
    return k;
  });
  const out = mergeGeometries(list, false)!;
  list.forEach((k) => k.dispose());
  return out;
}
export const tinted = (g: THREE.BufferGeometry, c: string) => build([{ g, c }]);

const memo = new Map<string, THREE.BufferGeometry>();
const once = (k: string, f: () => THREE.BufferGeometry) => {
  let g = memo.get(k);
  if (!g) memo.set(k, (g = f()));
  return g;
};

/** Box with rounded edges. */
export const rbox = (w: number, h: number, d: number, r = 0.08, s = 3) =>
  once(`b${w},${h},${d},${r},${s}`, () => {
    const k = s * 2 + 1;
    const g = new THREE.BoxGeometry(1, 1, 1, k, k, k);
    const rr = Math.min(r, w / 2, h / 2, d / 2);
    const b = [w / 2 - rr, h / 2 - rr, d / 2 - rr];
    const P = g.getAttribute("position");
    const N = g.getAttribute("normal");
    const half = 0.5 / k;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i);
      const sg = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)];
      n.set(v.x - sg[0] * half, v.y - sg[1] * half, v.z - sg[2] * half).normalize();
      P.setXYZ(i, b[0] * sg[0] + n.x * rr, b[1] * sg[1] + n.y * rr, b[2] * sg[2] + n.z * rr);
      N.setXYZ(i, n.x, n.y, n.z);
    }
    return g;
  });
/** Cylinder with a small bevel, so its edges catch light. */
export const cyl = (r: number, h: number, seg = 28, bev = 0.02, r2 = r) =>
  once(`c${r},${h},${seg},${bev},${r2}`, () => {
    const b = Math.min(bev, h / 2.2, r / 2);
    const y = h / 2;
    return new THREE.LatheGeometry(
      [[0.0001, -y], [r - b, -y], [r - b * 0.3, -y + b * 0.3], [r, -y + b], [r2, y - b], [r2 - b * 0.3, y - b * 0.3], [r2 - b, y], [0.0001, y]].map(([a, c]) => new THREE.Vector2(a, c)),
      seg,
    );
  });
export const ball = (r: number, w = 24, h = 16) => once(`s${r},${w},${h}`, () => new THREE.SphereGeometry(r, w, h));
export const cone = (r: number, h: number, seg = 24) => once(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg));
export const ring = (R: number, r: number, arc = Math.PI * 2, a = 12, b = 32) => once(`t${R},${r},${arc},${a},${b}`, () => new THREE.TorusGeometry(R, r, a, b, arc));
export const pill = (r: number, l: number, a = 8, b = 20) => once(`p${r},${l},${a},${b}`, () => new THREE.CapsuleGeometry(r, l, a, b));
export const lathe = (pts: [number, number][], seg = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

export function solid(shape: THREE.Shape | THREE.Shape[], depth: number, bevel = 0.02, curve = 10) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: curve });
  g.translate(0, 0, -depth / 2);
  return g;
}
/** Shapes from an SVG path, flipped so y points up. */
export function fromPath(d: string, scale: number, cx = 0, cy = 0) {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const m = new THREE.Matrix3().set(scale, 0, -cx * scale, 0, -scale, cy * scale, 0, 0, 1);
  return paths.flatMap((p) =>
    p.toShapes().map((s) => {
      const f = (pts: THREE.Vector2[]) => pts.map((q2) => q2.clone().applyMatrix3(m));
      const o = new THREE.Shape(f(s.getPoints(8)));
      o.holes.push(...s.holes.map((h) => new THREE.Path(f(h.getPoints(8)))));
      return o;
    }),
  );
}
