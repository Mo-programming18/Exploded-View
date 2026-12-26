'use client'

import { useEffect, useRef } from 'react'

/** The title opens in width over the first screen of scroll. */
export function HeroTitle() {
  const title = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let last = -1
    const update = () => {
      const open = Math.min(1, window.scrollY / (window.innerHeight * 0.7))
      if (Math.abs(open - last) < 0.004) return
      last = open
      title.current?.style.setProperty('--open', open.toFixed(3))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <h1 ref={title} className="display text-[clamp(3.25rem,8.4vw,6rem)]">
      <span className="block">Two cameras,</span>
      <span className="block">taken apart</span>
    </h1>
  )
}
