export type Tier = 'low' | 'medium' | 'high'

export const TIERS = {
  low: { dpr: 1, shadow: 1024, effects: false },
  medium: { dpr: 1.5, shadow: 1536, effects: false },
  high: { dpr: 2, shadow: 2048, effects: true },
} as const

export function hasWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

/** Graphics built into the processor share its memory and can't afford depth of field. */
function hasSharedGraphics() {
  const gl = document.createElement('canvas').getContext('webgl2')
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  const name = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return /intel(?!.*arc)|swiftshader|llvmpipe|mali|adreno|basic render/i.test(name)
}

export function detectTier(): Tier {
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency ?? 4
  if (coarse) return cores >= 6 ? 'medium' : 'low'
  return cores >= 8 && !hasSharedGraphics() ? 'high' : 'medium'
}
