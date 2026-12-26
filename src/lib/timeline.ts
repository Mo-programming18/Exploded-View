import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { MOVES } from '@/data/direction'
import { sectionTop } from './scroll'
import { START, target } from './stage'
import { getUi } from './store'

/**
 * One GSAP timeline for the whole page. A move is written in viewport heights
 * from the top of its section, so a second on this timeline is a pixel of
 * scroll and nothing drifts when the layout changes.
 */
export function buildTimeline() {
  const { compact, reducedMotion } = getUi()
  const first = { ...START, ...(compact ? COMPACT_START : WIDE_START) }
  Object.assign(target, first)
  const vh = window.innerHeight
  const max = Math.max(1, document.documentElement.scrollHeight - vh)
  const timeline = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } })

  timeline.set(target, first, 0)

  for (const move of MOVES) {
    const top = sectionTop(move.section)
    const from = Math.max(0, top + move.from * vh)
    const to = Math.min(max, top + move.to * vh)
    const values = { ...move.pose, ...(compact ? move.compact : undefined) }
    const duration = Math.max(1, to - from)
    // Reduced motion gets cuts instead of camera moves.
    if (reducedMotion) timeline.set(target, values, from + duration / 2)
    else timeline.to(target, { ...values, duration, ease: move.ease ?? 'sine.inOut' }, from)
  }
  timeline.to({}, { duration: 0.001 }, max)

  const trigger = ScrollTrigger.create({
    start: 0,
    end: max,
    onUpdate: (self) => timeline.time(self.progress * max),
  })
  timeline.time(window.scrollY)

  return () => {
    trigger.kill()
    timeline.kill()
  }
}

const WIDE_START = { rx: 0.17, rw: 0.62, rh: 0.8, ry: -0.09, spanW: 3 }
const COMPACT_START = { rx: 0, rw: 0.94, rh: 0.5, ry: -0.17, spanW: 2.7 }
