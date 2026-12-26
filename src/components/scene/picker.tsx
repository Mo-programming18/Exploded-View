'use client'

import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { Mesh, Raycaster, Vector2 } from 'three'

import { placementFor } from '@/data/parts'
import { hand } from '@/lib/stage'
import { getUi, setUi } from '@/lib/store'
import { clamp } from '@/lib/utils'
import { effective } from './rig'

const INTERACTIVE = 'a, button, input, [role="slider"], [role="radio"], [data-solid]'
const TAP_DISTANCE = 6

/**
 * Drag to turn, tap to pick, pinch or Ctrl + wheel to zoom. Listens on the
 * window because the page's sections sit above the canvas; vertical touch
 * swipes are left alone so the page always scrolls.
 */
export function Picker() {
  const { camera, scene, size } = useThree()

  useEffect(() => {
    const pointers = new Map<number, { x: number; y: number }>()
    const raycaster = new Raycaster()
    let moved = 0
    let pinch = 0

    const active = () => !['jobs'].includes(getUi().section)
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || !active()) return
      if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      moved = 0
      hand.down = true
    }
    const move = (event: PointerEvent) => {
      const last = pointers.get(event.pointerId)
      if (!last) return
      const dx = event.clientX - last.x
      const dy = event.clientY - last.y
      last.x = event.clientX
      last.y = event.clientY
      moved += Math.abs(dx) + Math.abs(dy)
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()] as [typeof last, typeof last]
        const gap = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinch && getUi().benchActive) hand.zoom = clamp(hand.zoom * (gap / pinch), 0.6, 3)
        pinch = gap
        return
      }
      if (moved < TAP_DISTANCE) return
      hand.yaw -= dx * 0.32
      if (event.pointerType === 'mouse' || getUi().benchActive) hand.pitch = clamp(hand.pitch + dy * 0.2, -50, 60)
    }
    const up = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return
      pinch = 0
      hand.down = pointers.size > 0
      if (event.type === 'pointerup' && moved < TAP_DISTANCE) pick(event.clientX, event.clientY)
    }
    const pick = (x: number, y: number) => {
      const { section, step, benchActive, product } = getUi()
      if (step < 0 && !benchActive) return
      const id = benchActive ? product : section === 'open-camera' ? 'camera' : 'phone'
      raycaster.setFromCamera(new Vector2((x / size.width) * 2 - 1, -(y / size.height) * 2 + 1), camera)
      const hit = raycaster
        .intersectObjects(scene.children, true)
        .find(({ object }) => object instanceof Mesh && object.userData.surface && Math.abs(id === 'camera' ? effective.camX : effective.phX) < 8)
      const partId = hit ? placementFor(id, hit.object.name).partId : null
      setUi({ selected: partId === getUi().selected ? null : partId })
    }
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey || !getUi().benchActive) return
      event.preventDefault()
      hand.zoom = clamp(hand.zoom * Math.exp(-event.deltaY * 0.004), 0.6, 3)
    }

    // A drag turns the model; it shouldn't also paint a text selection.
    const select = (event: Event) => {
      if (hand.down) event.preventDefault()
    }

    document.addEventListener('selectstart', select)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('wheel', wheel, { passive: false })
    return () => {
      document.removeEventListener('selectstart', select)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('wheel', wheel)
    }
  }, [camera, scene, size])

  return null
}

