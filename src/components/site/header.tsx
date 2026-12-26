'use client'

import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Button } from '@/components/ui/button'
import { playShutter } from '@/lib/sound'
import { setUi, useUi } from '@/lib/store'
import { cn } from '@/lib/utils'

const CHAPTERS = [
  { id: 'camera', label: 'Camera', covers: ['camera', 'surfaces', 'open-camera'] },
  { id: 'light', label: 'Light', covers: ['light'] },
  { id: 'phone', label: 'Phone', covers: ['phone', 'finish', 'open-phone'] },
  { id: 'jobs', label: 'Compare', covers: ['jobs'] },
  { id: 'workbench', label: 'Workbench', covers: ['workbench', 'end'] },
]

export function Header() {
  const section = useUi((s) => s.section)
  const sound = useUi((s) => s.sound)
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      bar.current!.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <header className={cn('gutter fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between gap-4 text-foreground transition-colors duration-500', section === 'light' && 'lights-out', section === 'jobs' && 'bg-[var(--paper-second)]')}>
      <div ref={bar} className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-foreground" />
      <a href="#top" className="display hidden rounded-sm text-lg sm:block">Two cameras</a>
      <nav aria-label="Chapters" className="-ml-2 min-w-0 sm:ml-0">
        <ul className="flex">
          {CHAPTERS.map((chapter) => {
            const active = chapter.covers.includes(section)
            return (
              <li key={chapter.id}>
                <a
                  href={`#${chapter.id}`}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'flex h-11 items-center rounded-full px-2 text-[0.8125rem] underline-offset-[6px] transition-[color] duration-200 hover:underline sm:px-3 sm:text-sm',
                    active ? 'font-semibold underline decoration-2' : 'text-muted',
                  )}
                >
                  {chapter.label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
      <Button
        variant="quiet"
        size="icon"
        className="-mr-3"
        aria-pressed={sound}
        aria-label={sound ? 'Mute sound' : 'Turn sound on'}
        title={sound ? 'Mute sound' : 'Turn sound on'}
        onClick={() => {
          setUi({ sound: !sound })
          if (!sound) playShutter()
        }}
      >
        {sound ? <Volume2 /> : <VolumeX />}
      </Button>
    </header>
  )
}
