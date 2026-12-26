import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { STEPS, TRAVEL } from '@/data/direction'
import { sectionTop, scrollToY } from './scroll'
import { bench, target } from './stage'
import { getUi, setUi } from './store'

/**
 * One set of controls, two owners. Inside an exploded sequence the scrollbar
 * owns the amount, so the slider and Play move the page. On the workbench they
 * move the model and leave the page alone.
 */
const inSequence = () => getUi().section === 'open-camera' || getUi().section === 'open-phone'

export function getAmount() {
  if (getUi().benchActive) return bench.explode
  return getUi().section === 'open-phone' ? target.phE : target.camE
}

/** Scroll offset, in viewport heights, at which the sequence shows this amount. */
function offsetFor(amount: number) {
  let previous = 0
  for (const step of STEPS) {
    if (amount <= step.value) {
      const share = (amount - previous) / (step.value - previous)
      // Inverse of the sine ease the timeline uses.
      return step.at - TRAVEL + (Math.acos(1 - 2 * share) / Math.PI) * TRAVEL
    }
    previous = step.value
  }
  return STEPS[STEPS.length - 1]!.at
}

let playing: gsap.core.Tween | null = null

export function pause() {
  playing?.kill()
  playing = null
  setUi({ playing: false })
}

export function setAmount(amount: number) {
  pause()
  if (getUi().benchActive) bench.explode = amount
  else if (inSequence()) {
    scrollToY(sectionTop(getUi().section) + offsetFor(amount) * window.innerHeight, { immediate: true })
    // Settle now, so a quick second key press starts from the new value.
    ScrollTrigger.update()
  }
}

export function play() {
  pause()
  const finished = () => {
    playing = null
    setUi({ playing: false })
  }
  if (getUi().benchActive) {
    if (bench.explode > 0.985) bench.explode = 0
    playing = gsap.to(bench, { explode: 1, duration: 7 * (1 - bench.explode) + 0.4, ease: 'none', onComplete: finished })
  } else if (inSequence()) {
    const top = sectionTop(getUi().section)
    const end = top + STEPS[STEPS.length - 1]!.at * window.innerHeight
    const start = getAmount() > 0.985 ? top : window.scrollY
    const head = { y: start }
    playing = gsap.to(head, {
      y: end,
      duration: ((end - start) / window.innerHeight) * 2.4 + 0.3,
      ease: 'none',
      onUpdate: () => scrollToY(head.y, { immediate: true }),
      onComplete: finished,
    })
  } else return
  setUi({ playing: true })
}

export function reset() {
  pause()
  if (getUi().benchActive) playing = gsap.to(bench, { explode: 0, duration: 0.9, ease: 'power3.out' })
  else if (inSequence()) scrollToY(sectionTop(getUi().section), { duration: 1 })
}

/** Any scroll, key or touch by the visitor takes the controls back. */
export function watchForTakeover() {
  const stop = () => {
    if (getUi().playing && !getUi().benchActive) pause()
  }
  const events = ['wheel', 'touchmove', 'keydown'] as const
  events.forEach((name) => window.addEventListener(name, stop, { passive: true }))
  return () => events.forEach((name) => window.removeEventListener(name, stop))
}
