'use client'

import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Box3, Color, Group, MathUtils, Mesh, MeshStandardMaterial, Vector3, type Material } from 'three'

import { placementFor, type ProductId } from '@/data/parts'
import { anchors, current } from '@/lib/stage'
import { playRelease, playShutter } from '@/lib/sound'
import { getUi, setUi } from '@/lib/store'
import { clamp, damp, easeInOut } from '@/lib/utils'
import { makeMaterial, type Surface } from './materials'
import { effective } from './rig'

export const MODEL_URL: Record<ProductId, string> = { camera: '/models/camera.glb', phone: '/models/phone.glb' }

interface Piece {
  mesh: Mesh
  partId: string | null
  lead: boolean
  home: Vector3
  travel: Vector3
  from: number
  to: number
  weight: number
  out: boolean
  /** Where its label points at rest: the top or bottom edge of the piece. */
  anchor: Vector3
  glow: number
}

function labelPoint(box: Box3, below: boolean) {
  const point = box.getCenter(new Vector3())
  const inset = (box.max.y - box.min.y) * 0.03
  point.y = below ? box.min.y + inset : box.max.y - inset
  return point
}

const HIGHLIGHT = new Color('#5f8db0')
const scratch = new Vector3()

export function Product({ id }: { id: ProductId }) {
  const { scene } = useGLTF(MODEL_URL[id], false, true)
  const group = useRef<Group>(null)

  const { root, pieces, materials } = useMemo(() => {
    const root = scene.clone(true)
    const pieces: Piece[] = []
    const cache = new Map<string, Material>()
    root.traverse((object) => {
      if (!(object instanceof Mesh)) return
      const { surface, color } = object.userData as { surface: Surface; color: string }
      const place = placementFor(id, object.name)
      // Parts that can be selected own their material, so one can light up alone.
      const key = `${place.partId ?? 'loose'}|${surface}|${color}`
      let material = cache.get(key)
      if (!material) cache.set(key, (material = makeMaterial(surface, color)))
      object.material = material
      const clear = surface === 'glass' || surface === 'amber'
      object.castShadow = !clear
      object.receiveShadow = !clear
      if (clear) object.renderOrder = 10
      const box = new Box3().setFromObject(object)
      pieces.push({
        mesh: object,
        partId: place.partId,
        lead: place.lead,
        home: object.position.clone(),
        travel: new Vector3(...place.travel),
        from: place.from,
        to: place.to,
        weight: clamp(box.getSize(scratch).length() / 1.6),
        out: false,
        anchor: labelPoint(box, place.below),
        glow: 0,
      })
    })
    return { root, pieces, materials: [...cache.values()] }
  }, [id, scene])

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials])

  useFrame(({ camera, size }, delta) => {
    const e = id === 'camera' ? effective.camE : effective.phE
    const x = id === 'camera' ? effective.camX : effective.phX
    const node = group.current!
    node.visible = Math.abs(x) < 8.5
    if (!node.visible) return
    node.position.x = x
    node.rotation.y = MathUtils.degToRad(id === 'camera' ? current.camRy : current.phRy)

    const { selected } = getUi()
    let released = -1
    let closed = false
    for (const piece of pieces) {
      const t = easeInOut(clamp((e - piece.from) / (piece.to - piece.from)))
      piece.mesh.position.copy(piece.home).addScaledVector(piece.travel, t)
      const out = t > 0.04
      if (out !== piece.out) {
        if (out) released = Math.max(released, piece.weight)
        else if (piece.from === 0) closed = true
        piece.out = out
      }
      const glow = damp(piece.glow, selected !== null && piece.partId === selected ? 1 : 0, 10, delta)
      if (Math.abs(glow - piece.glow) > 0.0005) {
        piece.glow = glow
        const material = piece.mesh.material
        if (material instanceof MeshStandardMaterial) {
          material.emissive.copy(HIGHLIGHT)
          material.emissiveIntensity = glow * 0.55
        }
      }
    }
    if (released >= 0) playRelease(released)
    if (closed) playShutter()

    node.updateMatrixWorld()
    for (const piece of pieces) {
      if (!piece.partId || !piece.lead) continue
      scratch.copy(piece.anchor).add(piece.mesh.position).sub(piece.home).applyMatrix4(node.matrixWorld).project(camera)
      let anchor = anchors.get(piece.partId)
      if (!anchor) anchors.set(piece.partId, (anchor = { x: 0, y: 0, visible: false }))
      anchor.x = (scratch.x * 0.5 + 0.5) * size.width
      anchor.y = (-scratch.y * 0.5 + 0.5) * size.height
      anchor.visible = scratch.z < 1 && anchor.x > 0 && anchor.x < size.width && anchor.y > 0 && anchor.y < size.height
    }
  })

  return (
    <group ref={group}>
      <primitive object={root} />
    </group>
  )
}

/** Runs once both models are parsed and on screen. */
export function ReadySignal() {
  useEffect(() => {
    const frame = requestAnimationFrame(() => setUi({ modelsReady: true }))
    return () => cancelAnimationFrame(frame)
  }, [])
  return null
}

