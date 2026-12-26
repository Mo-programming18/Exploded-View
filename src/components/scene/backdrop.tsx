'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { Color, ShaderMaterial } from 'three'

import { current } from '@/lib/stage'

/** Linear-light paper colours; keep in step with the CSS tokens of the same names. */
export const PAPER = { first: '#d9dddc', second: '#a9c6d6', dark: '#0b0d0f' }

/**
 * Two rolls of seamless paper. The second unrolls over the first with a shaded
 * curl at its leading edge, the way a set is changed between products.
 */
export function Backdrop() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uFirst: { value: new Color(PAPER.first) },
          uSecond: { value: new Color(PAPER.second) },
          uDark: { value: new Color(PAPER.dark) },
          uPaper: { value: 0 },
          uLights: { value: 0 },
        },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
        fragmentShader: `
          varying vec2 vUv;
          uniform vec3 uFirst, uSecond, uDark; uniform float uPaper, uLights;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
          vec3 sweep(vec3 c, vec2 p){
            float floorShade = smoothstep(0.42, 0.0, p.y) * 0.10;
            float falloff = smoothstep(0.35, 1.15, distance(p, vec2(0.56, 0.62))) * 0.16;
            return c * (1.0 - floorShade - falloff);
          }
          void main(){
            vec3 a = sweep(uFirst, vUv);
            vec3 b = sweep(uSecond, vUv);
            float edge = mix(1.12, -0.2, uPaper);
            float d = vUv.y - edge;
            float roll = 0.075;
            vec3 c = a * (1.0 - 0.30 * smoothstep(-0.16, 0.0, d) * step(d, 0.0) * step(0.001, uPaper));
            if (d > 0.0) {
              float t = clamp(d / roll, 0.0, 1.0);
              float curl = sin(t * 3.14159);
              c = b * mix(1.0, 0.62 + 0.5 * curl, step(d, roll));
              c *= 1.0 - 0.18 * exp(-max(d - roll, 0.0) * 34.0) * step(roll, d);
            }
            c = mix(c, uDark, uLights);
            c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  )

  useFrame(() => {
    material.uniforms.uPaper!.value = current.paper
    material.uniforms.uLights!.value = current.dark
  })

  return (
    <mesh frustumCulled={false} renderOrder={-100} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
