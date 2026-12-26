'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect } from 'react'

import { STEPS, TRAVEL } from '@/data/direction'
import { registerLenis, sectionTop } from '@/lib/scroll'
import { getUi, setUi } from '@/lib/store'
import { buildTimeline } from '@/lib/timeline'

gsap.registerPlugin(ScrollTrigger)

export const SECTIONS = [
  'top', 'camera', 'surfaces', 'open-camera', 'light', 'phone', 'finish', 'open-phone', 'jobs', 'workbench', 'end',
] as const

/** Owns scrolling: smooth wheel, the master timeline, and which section is current. */
export function Director() {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const narrow = window.matchMedia('(max-width: 900px), (max-aspect-ratio: 1/1)')
    setUi({ reducedMotion: motion.matches, compact: narrow.matches })

    let lenis: Lenis | null = null
    const raf = (time: number) => lenis?.raf(time * 1000)
    if (!motion.matches) {
      // Wheel only: touch keeps the platform's own momentum.
      lenis = new Lenis({ lerp: 0.14, anchors: true })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)
      registerLenis(lenis)
    }

    let dispose = buildTimeline()
    let width = window.innerWidth
    let height = document.documentElement.scrollHeight
    const rebuild = () => {
      setUi({ reducedMotion: motion.matches, compact: narrow.matches })
      dispose()
      dispose = buildTimeline()
      mark()
    }
    // Mobile toolbars change the height alone; only a real layout change rebuilds.
    const observer = new ResizeObserver(() => {
      const nextHeight = document.documentElement.scrollHeight
      if (window.innerWidth === width && Math.abs(nextHeight - height) < 4) return
      width = window.innerWidth
      height = nextHeight
      rebuild()
    })
    observer.observe(document.body)

    const mark = () => {
      const vh = window.innerHeight
      let section: string = 'top'
      for (const id of SECTIONS) if (sectionTop(id) <= window.scrollY + vh * 0.5) section = id
      let step = -1
      if (section === 'open-camera' || section === 'open-phone') {
        const local = (window.scrollY - sectionTop(section)) / vh
        STEPS.forEach((s, i) => {
          if (local >= s.at - TRAVEL * 0.55) step = i
        })
      }
      const ui = getUi()
      if (ui.section !== section || ui.step !== step) {
        setUi({ section, step, benchActive: section === 'workbench', selected: null })
      }
    }
    mark()
    window.addEventListener('scroll', mark, { passive: true })
    motion.addEventListener('change', rebuild)

    return () => {
      window.removeEventListener('scroll', mark)
      motion.removeEventListener('change', rebuild)
      observer.disconnect()
      dispose()
      gsap.ticker.remove(raf)
      registerLenis(null)
      lenis?.destroy()
    }
  }, [])

  return null
}
