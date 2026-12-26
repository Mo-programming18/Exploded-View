'use client'

import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { DepthOfField, EffectComposer, SMAA } from '@react-three/postprocessing'
import type { DepthOfFieldEffect } from 'postprocessing'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { NeutralToneMapping, PCFShadowMap, Vector3 } from 'three'

import { current } from '@/lib/stage'
import { setUi } from '@/lib/store'
import { Backdrop } from './backdrop'
import { LightRays } from './light-rays'
import { Lights } from './lights'
import { Picker } from './picker'
import { Product, ReadySignal } from './product'
import { detectTier, TIERS, type Tier } from './quality'
import { Rig } from './rig'

export default function StageCanvas() {
  const [tier, setTier] = useState<Tier>(detectTier)
  const [visible, setVisible] = useState(true)
  const settings = TIERS[tier]

  useEffect(() => {
    const change = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])

  return (
    <Canvas
      shadows={{ type: PCFShadowMap }}
      dpr={[1, settings.dpr]}
      frameloop={visible ? 'always' : 'never'}
      camera={{ fov: 24, near: 0.1, far: 60, position: [4, 1, 7] }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', () => setUi({ webgl: 'missing' }), { once: true })
      }}
    >
      <PerformanceMonitor
        onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))}
        flipflops={3}
      />
      <AdaptiveDpr />
      <Rig />
      <Backdrop />
      <Lights shadow={settings.shadow} />
      <Suspense fallback={null}>
        <Product id="camera" />
        <Product id="phone" />
        <ReadySignal />
      </Suspense>
      <LightRays />
      <Picker />
      {settings.effects && <Focus />}
    </Canvas>
  )
}

/** Shallow focus for the close-ups only; it is off the rest of the time. */
function Focus() {
  const [on, setOn] = useState(false)
  const effect = useRef<DepthOfFieldEffect>(null)
  const focus = useMemo(() => new Vector3(), [])

  useFrame(() => {
    const wanted = current.dof > 0.04
    if (wanted !== on) setOn(wanted)
    if (effect.current) {
      focus.set(current.tx, current.ty, current.tz)
      effect.current.bokehScale = current.dof * 2.6
    }
  })

  if (!on) return null
  return (
    <EffectComposer multisampling={0}>
      <DepthOfField ref={effect} target={focus} worldFocusRange={2.2} bokehScale={0} height={540} />
      <SMAA />
    </EffectComposer>
  )
}
