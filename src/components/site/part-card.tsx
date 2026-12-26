'use client'

import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'

import { Button } from '@/components/ui/button'
import { findPart } from '@/data/parts'
import { setUi, useUi } from '@/lib/store'

/** What the picked part is, and whether the reference picture shows it. */
export function PartCard() {
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setUi({ selected: null })
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

  const selected = useUi((s) => s.selected)
  const reduced = useUi((s) => s.reducedMotion)
  const part = selected ? findPart(selected) : undefined

  return (
    <div className="gutter pointer-events-none fixed inset-x-0 bottom-28 z-30 flex justify-end" aria-live="polite">
      <AnimatePresence mode="wait">
        {part && (
          <motion.div
            key={part.id}
            data-solid
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : 8, transition: { duration: 0.14 } }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto relative w-full max-w-sm rounded-2xl bg-white p-5 pr-14 shadow-[0_18px_40px_-18px_rgb(20_24_27/0.5)]"
          >
            <h3 className="text-lg font-semibold leading-tight">{part.label}</h3>
            <p className="mt-2 text-[0.9375rem] leading-normal text-muted">{part.note}</p>
            <p className="mt-3 text-sm font-medium">
              {part.evidence === 'seen' ? 'Visible in the reference picture.' : 'Our guess: the reference picture doesn’t show it clearly.'}
            </p>
            <Button variant="quiet" size="icon" className="absolute right-2 top-2" aria-label="Close" onClick={() => setUi({ selected: null })}>
              <X />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
