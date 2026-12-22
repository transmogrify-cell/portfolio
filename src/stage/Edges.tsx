import { useMemo } from "react";
import * as THREE from "three";

/** Fades a scene out at the edges of its slot, so nothing ends in a hard line. Sizes are fractions of the slot. */
export function Edges({ top = 0, right = 0, bottom = 0, left = 0 }: { top?: number; right?: number; bottom?: number; left?: number }) {
  const m = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        transparent: true,
        // Multiplies what is already drawn, colour and alpha, by this mesh's alpha.
        blending: THREE.CustomBlending,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.SrcAlphaFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.SrcAlphaFactor,
        uniforms: { uE: { value: new THREE.Vector4(top, right, bottom, left) } },
        vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }",
        fragmentShader:
          "varying vec2 v; uniform vec4 uE; float s(float e, float x){ return e <= 0. ? 1. : smoothstep(0., e, x); } void main(){ gl_FragColor = vec4(0., 0., 0., s(uE.x, 1.-v.y) * s(uE.y, 1.-v.x) * s(uE.z, v.y) * s(uE.w, v.x)); }",
      }),
    [top, right, bottom, left],
  );
  return (
    <mesh material={m} frustumCulled={false} renderOrder={1000}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
