'use client'

import { useEffect, useRef } from 'react'

import { partsOf, type PartInfo } from '@/data/parts'
import { anchors } from '@/lib/stage'
import { setUi, useUi } from '@/lib/store'
import { cn } from '@/lib/utils'

const ROW = 46
const GAP = 12

/**
 * Part names pinned to the model. Positions are written straight to the DOM on
 * each frame; React only decides which labels exist.
 */
export function Labels() {
  const step = useUi((s) => s.step)
  const section = useUi((s) => s.section)
  const compact = useUi((s) => s.compact)
  const bench = useUi((s) => s.benchActive)
  const product = useUi((s) => s.product)
  const selected = useUi((s) => s.selected)
  const webgl = useUi((s) => s.webgl)

  let parts: PartInfo[] = []
  if (step >= 0) {
    const all = partsOf(section === 'open-camera' ? 'camera' : 'phone')
    parts = all.filter((part) => part.step === step && part.labelled).slice(0, compact ? 3 : 6)
    const picked = all.find((part) => part.id === selected)
    if (picked && !parts.includes(picked)) parts = [...parts, picked]
  } else if (bench) {
    parts = partsOf(product).filter((part) => part.id === selected)
  }
  if (webgl === 'missing') parts = []

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      <LabelLayer key={parts.map((part) => part.id).join()} parts={parts} selected={selected} />
    </div>
  )
}

function LabelLayer({ parts, selected }: { parts: PartInfo[]; selected: string | null }) {
  const nodes = useRef(new Map<string, HTMLButtonElement>())
  const lines = useRef(new Map<string, SVGLineElement>())

  useEffect(() => {
    let frame = 0
    const widths = new Map<string, number>()
    nodes.current.forEach((node, id) => widths.set(id, node.offsetWidth))

    const place = () => {
      const width = window.innerWidth
      const placed: { x0: number; x1: number; y: number }[] = []
      const visible = parts
        .map((part) => ({ part, anchor: anchors.get(part.id) }))
        .filter(({ anchor }) => anchor?.visible)
        .sort((a, b) => a.anchor!.x - b.anchor!.x)

      parts.forEach((part) => {
        const shown = visible.some((entry) => entry.part === part)
        const node = nodes.current.get(part.id)
        if (node) node.style.visibility = shown ? 'visible' : 'hidden'
        lines.current.get(part.id)?.setAttribute('visibility', shown ? 'visible' : 'hidden')
      })

      for (const { part, anchor } of visible) {
        const w = widths.get(part.id) ?? 120
        const fit = (value: number) => Math.min(Math.max(value, w / 2 + GAP), width - w / 2 - GAP)
        let x = fit(anchor!.x + (part.aside ?? 0) * Math.max(width, 900))
        const rise = part.below ? 1 : -1
        let y = Math.max(anchor!.y + rise * part.reach * window.innerHeight, 76)
        // Step further out until nothing already placed is underneath.
        for (let guard = 0; guard < 8; guard++) {
          const clash = placed.some((box) => Math.abs(box.y - y) < ROW && x - w / 2 < box.x1 + GAP && x + w / 2 > box.x0 - GAP)
          if (!clash) break
          y += rise * ROW
        }
        // Out of room at the top: move sideways instead.
        if (y < 76) {
          y = 76
          for (const box of placed) {
            if (Math.abs(box.y - y) < ROW && x - w / 2 < box.x1 + GAP && x + w / 2 > box.x0 - GAP) x = fit(box.x1 + GAP + w / 2)
          }
        }
        placed.push({ x0: x - w / 2, x1: x + w / 2, y })
        nodes.current.get(part.id)!.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
        const line = lines.current.get(part.id)!
        line.setAttribute('x1', String(anchor!.x))
        line.setAttribute('y1', String(anchor!.y))
        line.setAttribute('x2', String(part.aside ? x - Math.sign(part.aside) * (w / 2 - 6) : x))
        line.setAttribute('y2', String(part.aside ? y : y - rise * 14))
      }
      frame = requestAnimationFrame(place)
    }
    frame = requestAnimationFrame(place)
    return () => cancelAnimationFrame(frame)
  }, [parts])

  return (
    <>
      <svg className="absolute inset-0 size-full text-foreground" aria-hidden="true">
        <defs>
          <marker id="dot" markerWidth="6" markerHeight="6" refX="3" refY="3"><circle cx="3" cy="3" r="2.4" fill="currentColor" /></marker>
        </defs>
        {parts.map((part) => (
          <line
            key={part.id}
            ref={(node) => { if (node) lines.current.set(part.id, node); else lines.current.delete(part.id) }}
            stroke="currentColor" strokeWidth="1" markerStart="url(#dot)" visibility="hidden"
          />
        ))}
      </svg>
      {parts.map((part) => (
        <button
          key={part.id}
          ref={(node) => { if (node) nodes.current.set(part.id, node); else nodes.current.delete(part.id) }}
          type="button"
          aria-pressed={selected === part.id}
          onClick={() => setUi({ selected: selected === part.id ? null : part.id })}
          className={cn(
            'pointer-events-auto absolute left-0 top-0 flex h-11 cursor-pointer items-center whitespace-nowrap text-sm font-medium [visibility:hidden]',
          )}
        >
          <span className={cn('rounded-full px-3 py-1 transition-colors duration-200', selected === part.id ? 'bg-foreground text-background' : 'bg-white/75 hover:bg-white')}>
            {part.label}
          </span>
        </button>
      ))}
    </>
  )
}
