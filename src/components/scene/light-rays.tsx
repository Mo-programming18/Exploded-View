'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, type LineSegments, ShaderMaterial } from 'three'

import { LIGHT_AXIS, LIGHT_PATH } from '@/data/parts'
import { current } from '@/lib/stage'
import { effective } from './rig'

const RAYS = 26

/**
 * Light drawn through the opened lens. Each ray is a polyline from the world,
 * through the glass where it is standing now, to one point on the sensor.
 */
export function LightRays() {
  const lines = useRef<LineSegments>(null)
  const { geometry, material } = useMemo(() => {
    const steps = LIGHT_PATH.length - 1
    const geometry = new BufferGeometry()
    const position = new Float32Array(RAYS * steps * 6)
    const along = new Float32Array(RAYS * steps * 2)
    let p = 0
    let a = 0
    for (let ray = 0; ray < RAYS; ray++) {
      const angle = (ray / RAYS) * Math.PI * 2
      const spread = ray % 2 ? 1 : 0.55
      for (let i = 0; i < steps; i++) {
        for (const k of [i, i + 1]) {
          const [z, radius] = LIGHT_PATH[k]!
          position[p++] = Math.cos(angle) * radius * spread
          position[p++] = Math.sin(angle) * radius * spread
          position[p++] = z
          along[a++] = k / steps
        }
      }
    }
    geometry.setAttribute('position', new BufferAttribute(position, 3))
    geometry.setAttribute('along', new BufferAttribute(along, 1))
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      // Drawn over the barrel, so the whole path stays readable.
      depthTest: false,
      blending: AdditiveBlending,
      uniforms: { uHead: { value: 0 }, uFade: { value: 0 } },
      vertexShader: `attribute float along; varying float vAlong;
        void main(){ vAlong = along; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying float vAlong; uniform float uHead, uFade;
        void main(){
          float lit = step(vAlong, uHead);
          float tip = exp(-max(uHead - vAlong, 0.0) * 16.0);
          gl_FragColor = vec4(mix(vec3(1.0,0.80,0.52), vec3(1.0), tip), lit * uFade * (0.34 + 0.66 * tip));
        }`,
    })
    return { geometry, material }
  }, [])

  useFrame(() => {
    const fade = current.dark
    lines.current!.visible = fade > 0.02 && current.light > 0.002
    material.uniforms.uHead!.value = current.light * 1.05
    material.uniforms.uFade!.value = fade
    lines.current!.position.set(effective.camX + LIGHT_AXIS[0], LIGHT_AXIS[1], 0)
  })

  return <lineSegments ref={lines} geometry={geometry} material={material} frustumCulled={false} renderOrder={20} />
}
