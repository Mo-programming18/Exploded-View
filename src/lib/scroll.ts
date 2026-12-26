import type Lenis from 'lenis'

import { getUi } from './store'

let engine: Lenis | null = null
export const registerLenis = (lenis: Lenis | null) => {
  engine = lenis
}

/** Every scripted scroll goes through here, so reduced motion is honoured once. */
export function scrollToY(y: number, { immediate = false, duration = 1.2 } = {}) {
  if (engine) engine.scrollTo(y, { immediate, duration, force: true })
  else window.scrollTo({ top: y, behavior: immediate || getUi().reducedMotion ? 'auto' : 'smooth' })
}

export const sectionTop = (id: string) => {
  const element = document.getElementById(id)
  return element ? element.getBoundingClientRect().top + window.scrollY : 0
}
