'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { MathUtils, type PerspectiveCamera } from 'three'

import { bench, current, hand, START, target, type PoseKey } from '@/lib/stage'
import { getUi } from '@/lib/store'
import { clamp, damp, lerp } from '@/lib/utils'

const KEYS = Object.keys(START) as PoseKey[]
export const effective = { camE: 0, phE: 0, camX: 0, phX: 0, camSwap: 1 }

/** Eases the pose, adds the visitor's own rotation, and frames the shot. */
export function Rig() {
  const { camera, size, gl } = useThree()

  useEffect(() => {
    Object.assign(current, target)
  }, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const { reducedMotion, benchActive, product } = getUi()
    const rate = reducedMotion ? 60 : 7
    for (const key of KEYS) current[key] = damp(current[key], target[key], rate, dt)

    if (!benchActive && !hand.down) {
      hand.yaw = damp(hand.yaw, 0, 1.6, dt)
      hand.pitch = damp(hand.pitch, 0, 1.6, dt)
      hand.zoom = damp(hand.zoom, 1, 3, dt)
    }

    // On the workbench the chosen product and its slider take over from the scroll.
    const b = current.bench
    effective.camSwap = damp(effective.camSwap, product === 'camera' ? 1 : 0, reducedMotion ? 60 : 5, dt)
    const s = effective.camSwap
    effective.camE = lerp(current.camE, bench.explode, b)
    effective.phE = lerp(current.phE, bench.explode, b)
    effective.camX = lerp(current.camX, -9 * (1 - s), b)
    effective.phX = lerp(current.phX, 9 * s, b)

    const phoneBench = b * (1 - s)
    const spanW = lerp(current.spanW, lerp(1.6, 4.1, bench.explode), phoneBench)
    const spanH = lerp(current.spanH, 2, phoneBench)
    const tz = lerp(current.tz, 0.15 + bench.explode * 0.5, phoneBench)

    const lens = camera as PerspectiveCamera
    const half = Math.tan(MathUtils.degToRad(lens.fov / 2))
    const aspect = size.width / size.height
    const distance = Math.max(spanH / current.rh, spanW / (current.rw * aspect)) / (2 * half) / hand.zoom

    const az = MathUtils.degToRad(current.az + hand.yaw)
    const el = MathUtils.degToRad(clamp(current.el + hand.pitch, -60, 80))
    lens.position.set(
      current.tx + Math.sin(az) * Math.cos(el) * distance,
      current.ty + Math.sin(el) * distance,
      tz + Math.cos(az) * Math.cos(el) * distance,
    )
    lens.lookAt(current.tx, current.ty, tz)
    lens.setViewOffset(
      size.width, size.height,
      -current.rx * size.width, -current.ry * size.height,
      size.width, size.height,
    )
    gl.domElement.dataset.ready = 'true'
  }, -10)

  return null
}
