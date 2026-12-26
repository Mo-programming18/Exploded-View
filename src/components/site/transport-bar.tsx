'use client'

import gsap from 'gsap'
import { ChevronsRight, Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { scrollToY, sectionTop } from '@/lib/scroll'
import { useUi } from '@/lib/store'
import { getAmount, pause, play, reset, setAmount, watchForTakeover } from '@/lib/transport'
import { cn } from '@/lib/utils'

/** Slider and playback, shown wherever a product can be opened. */
export function TransportBar() {
  const section = useUi((s) => s.section)
  const bench = useUi((s) => s.benchActive)
  const playing = useUi((s) => s.playing)
  const webgl = useUi((s) => s.webgl)
  const reducedMotion = useUi((s) => s.reducedMotion)
  const [amount, setShown] = useState(0)
  const visible = (bench || section === 'open-camera' || section === 'open-phone') && webgl !== 'missing'

  useEffect(() => watchForTakeover(), [])
  useEffect(() => {
    if (!visible) return pause
    const read = () => setShown(Math.round(getAmount() * 100))
    gsap.ticker.add(read)
    return () => gsap.ticker.remove(read)
  }, [visible, section])

  const next = section === 'open-camera' ? 'light' : 'jobs'

  return (
    <div
      inert={!visible}
      data-solid
      className={cn(
        'fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-xl items-center gap-1 rounded-full bg-white py-1.5 pl-1.5 pr-2 shadow-[0_18px_40px_-18px_rgb(20_24_27/0.55)] transition-[opacity,translate] duration-300 sm:bottom-6',
        visible ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
      )}
      role="group"
      aria-label="Exploded view controls"
    >
      <Button size="icon" onClick={playing ? pause : play} aria-label={playing ? 'Pause' : amount >= 99 ? 'Replay' : 'Play'} title={playing ? 'Pause' : amount >= 99 ? 'Replay' : 'Play'}>
        {playing ? <Pause /> : <Play />}
      </Button>
      <Button variant="quiet" size="icon" onClick={reset} aria-label="Reset to assembled" title="Reset to assembled">
        <RotateCcw />
      </Button>
      <Slider
        className="mx-2"
        label="Exploded view"
        valueText={`${amount}% open`}
        value={[amount]}
        max={100}
        // With reduced motion the page opens the product in four cuts.
        step={reducedMotion && !bench ? 25 : 1}
        onValueChange={([value = 0]) => {
          setAmount(value / 100)
          setShown(value)
        }}
      />
      <output className="w-12 text-right text-sm font-medium tabular-nums">{amount}%</output>
      {!bench && (
        <Button variant="quiet" className="px-3" onClick={() => scrollToY(sectionTop(next))}>
          Skip <ChevronsRight className="hidden sm:block" />
        </Button>
      )}
    </div>
  )
}
