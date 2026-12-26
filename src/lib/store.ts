import { useSyncExternalStore } from 'react'

import type { ProductId } from '@/data/parts'

/**
 * UI state that React renders from. Anything that changes every frame lives in
 * `stage.ts` instead, so scrolling never causes a React render.
 */
export interface UiState {
  modelsReady: boolean
  webgl: 'unknown' | 'ok' | 'missing'
  reducedMotion: boolean
  compact: boolean
  section: string
  /** Step of the exploded sequence on screen, or -1. */
  step: number
  selected: string | null
  product: ProductId
  benchActive: boolean
  playing: boolean
  sound: boolean
}

let state: UiState = {
  modelsReady: false,
  webgl: 'unknown',
  reducedMotion: false,
  compact: false,
  section: 'top',
  step: -1,
  selected: null,
  product: 'camera',
  benchActive: false,
  playing: false,
  sound: false,
}
const initial = state
const listeners = new Set<() => void>()

export const getUi = () => state

export function setUi(patch: Partial<UiState>) {
  const keys = Object.keys(patch) as (keyof UiState)[]
  if (keys.every((key) => state[key] === patch[key])) return
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function useUi<T>(select: (state: UiState) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(initial))
}
