'use client'

import { motion } from 'motion/react'

import { useUi } from '@/lib/store'
import { cn } from '@/lib/utils'

interface Step { title: string; body: string }

/**
 * The pinned text of an exploded sequence. All steps stay in the document for
 * screen readers and find-in-page; only the current one is painted.
 */
export function OpeningText({ section, heading, steps }: { section: string; heading: string; steps: readonly Step[] }) {
  const step = useUi((s) => (s.section === section ? s.step : -1))
  const reduced = useUi((s) => s.reducedMotion)
  const shown = Math.max(step, 0)

  return (
    <div className="gutter pointer-events-none sticky top-0 h-svh">
      <h2 className="sr-only">{heading}</h2>
      <ol className="absolute inset-x-[inherit] bottom-28 grid max-w-[21rem] [inset-inline-start:clamp(1.25rem,4.5vw,4.5rem)] max-lg:max-w-[calc(100vw-2.5rem)] lg:bottom-auto lg:top-28">
        {steps.map((item, i) => (
          <motion.li
            key={item.title}
            className={cn('col-start-1 row-start-1 self-end lg:self-start')}
            initial={false}
            animate={{ opacity: i === shown ? 1 : 0, y: i === shown || reduced ? 0 : i < shown ? -18 : 18 }}
            transition={{ duration: reduced ? 0 : 0.4, delay: i === shown && !reduced ? 0.12 : 0, ease: [0.16, 1, 0.3, 1] }}
          >
            <h3 className="display text-[clamp(1.75rem,3.2vw,2.75rem)]" style={{ '--open': ((i + 1) / steps.length) * 0.9 } as React.CSSProperties}>
              {item.title}
            </h3>
            <p className="mt-3 text-muted max-lg:text-[0.9375rem] max-lg:leading-normal">{item.body}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
