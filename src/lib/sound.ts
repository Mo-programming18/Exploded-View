import { getUi } from './store'

/**
 * Small synthesised mechanical sounds: no audio files, nothing plays until the
 * visitor turns sound on, which is also the gesture browsers require.
 */
let context: AudioContext | null = null
let noise: AudioBuffer | null = null
let last = 0

function ensure() {
  if (!context) {
    context = new AudioContext()
    noise = context.createBuffer(1, context.sampleRate * 0.25, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (context.state === 'suspended') void context.resume()
  return context
}

function tick(at: number, frequency: number, gain: number, length: number) {
  const ctx = context!
  const source = ctx.createBufferSource()
  source.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  filter.Q.value = 3
  const envelope = ctx.createGain()
  envelope.gain.setValueAtTime(gain, at)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + length)
  source.connect(filter).connect(envelope).connect(ctx.destination)
  source.start(at, 0, length)
}

/** One part leaving its seat. `weight` 0 is a screw, 1 is a shell. */
export function playRelease(weight = 0.5) {
  if (!getUi().sound) return
  const ctx = ensure()
  if (ctx.currentTime - last < 0.05) return
  last = ctx.currentTime
  tick(ctx.currentTime, 3400 - weight * 2200, 0.16, 0.05 + weight * 0.05)
}

/** Two-curtain shutter, for a product closing up again. */
export function playShutter() {
  if (!getUi().sound) return
  const ctx = ensure()
  const now = ctx.currentTime
  tick(now, 1500, 0.35, 0.05)
  tick(now + 0.07, 1100, 0.3, 0.07)
  tick(now + 0.075, 260, 0.3, 0.1)
}
