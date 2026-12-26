'use client'

import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import type { AmbientLight, DirectionalLight, ShadowMaterial } from 'three'

import { current } from '@/lib/stage'

/** A product table: big soft key above, strip lights either side, low fill. */
export function Lights({ shadow }: { shadow: number }) {
  const key = useRef<DirectionalLight>(null)
  const rim = useRef<DirectionalLight>(null)
  const fill = useRef<AmbientLight>(null)
  const ground = useRef<ShadowMaterial>(null)
  const scene = useThree((state) => state.scene)

  useFrame(() => {
    const on = 1 - current.dark
    scene.environmentIntensity = 0.16 + on * 1.05
    key.current!.intensity = on * 2.6
    rim.current!.intensity = 0.5 + on * 1.1
    fill.current!.intensity = on * 0.55
    ground.current!.opacity = on * 0.2
  })

  return (
    <>
      <ambientLight ref={fill} />
      <directionalLight
        ref={key}
        position={[2.6, 6, 4.4]}
        castShadow
        shadow-mapSize={[shadow, shadow]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.012}
        shadow-radius={7}
      >
        <orthographicCamera attach="shadow-camera" args={[-4.6, 4.6, 4.2, -4.2, 0.5, 16]} />
      </directionalLight>
      <directionalLight ref={rim} position={[-5, 2.5, -4]} color="#f4f6f8" />
      <mesh rotation-x={-Math.PI / 2} position-y={-1.35} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial ref={ground} transparent opacity={0.2} />
      </mesh>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#464646']} />
        <Lightformer form="rect" intensity={5} position={[0, 6, 1.5]} rotation-x={Math.PI / 2} scale={[7, 4, 1]} />
        <Lightformer form="rect" intensity={7} position={[6, 1.6, 2.4]} rotation-y={-Math.PI / 2} scale={[1.1, 6, 1]} />
        <Lightformer form="rect" intensity={3.2} position={[-6, 1.2, 3]} rotation-y={Math.PI / 2} scale={[3, 5, 1]} />
        <Lightformer form="rect" intensity={3.4} position={[2, 1.4, 7]} rotation-y={Math.PI} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#f2f4f6" position={[-2, 2.5, -6]} scale={[7, 1.2, 1]} />
      </Environment>
    </>
  )
}
