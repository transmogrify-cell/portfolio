import * as THREE from "three";

/** A dark photo studio rendered once into an environment map: one white soft box, and cyan, magenta and amber strips for the edges. */
export function makeStudio(gl: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(30, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader:
        "varying vec3 p; void main(){ float y = p.y*.5+.5; vec3 a = vec3(.13,.11,.26); vec3 b = vec3(.16,.18,.40); vec3 c = vec3(.22,.29,.66); vec3 k = y<.5 ? mix(a,b,y*2.) : mix(b,c,y*2.-1.); gl_FragColor = vec4(k,1.); }",
    }),
  );
  s.add(dome);
  const box = (w: number, h: number, x: number, y: number, z: number, c: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(11, 7, 2, 13, 5, [10, 9.6, 9.2]);
  box(3.4, 13, -12, 3, -5, [0.5, 4.6, 8]);
  box(3.4, 12, 12, 1, -6, [8, 0.8, 4]);
  box(9, 3, 0, 5, 14, [4.2, 4, 3.8]);
  box(9, 5, -4, 4, -14, [2.6, 1.6, 7]);
  box(7, 2, 5, -9, 9, [5, 2, 0.4]);
  const p = new THREE.PMREMGenerator(gl);
  const t = p.fromScene(s, 0.025).texture;
  p.dispose();
  return t;
}
