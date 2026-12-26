'use client'

import { ZoomIn, ZoomOut } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { partsOf, type ProductId } from '@/data/parts'
import { hand } from '@/lib/stage'
import { setUi, useUi } from '@/lib/store'
import { clamp, cn } from '@/lib/utils'

const zoom = (factor: number) => {
  hand.zoom = clamp(hand.zoom * factor, 0.6, 3)
}

export function WorkbenchHint() {
  const flat = useUi((s) => s.webgl === 'missing')
  return (
    <p className="mt-3 text-muted">
      {flat ? 'Choose a part to find out what it is.' : 'Drag to turn it. Tap a part to find out what it is.'}
    </p>
  )
}

export function WorkbenchPanel() {
  const product = useUi((s) => s.product)
  const selected = useUi((s) => s.selected)
  const webgl = useUi((s) => s.webgl)
  const parts = partsOf(product)

  return (
    <div className="pointer-events-auto" data-solid>
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          value={product}
          aria-label="Product on the workbench"
          onValueChange={(value) => value && setUi({ product: value as ProductId, selected: null })}
        >
          <ToggleGroupItem value="camera">Camera</ToggleGroupItem>
          <ToggleGroupItem value="phone">Phone</ToggleGroupItem>
        </ToggleGroup>
        {webgl !== 'missing' && (
          <div className="flex">
            <Button variant="quiet" size="icon" aria-label="Zoom in" title="Zoom in" onClick={() => zoom(1.25)}><ZoomIn /></Button>
            <Button variant="quiet" size="icon" aria-label="Zoom out" title="Zoom out" onClick={() => zoom(0.8)}><ZoomOut /></Button>
          </div>
        )}
      </div>
      <ul className="mt-5 flex gap-1 overflow-x-auto [scrollbar-width:none] lg:-ml-4 lg:max-h-[52svh] lg:flex-col lg:overflow-y-auto lg:[scrollbar-color:var(--muted)_transparent] lg:[scrollbar-width:thin]" aria-label={`Parts of the ${product}`} data-lenis-prevent>
        {parts.map((part) => (
          <li key={part.id} className="shrink-0">
            <button
              type="button"
              aria-pressed={selected === part.id}
              onClick={() => setUi({ selected: selected === part.id ? null : part.id })}
              className={cn(
                'min-h-11 cursor-pointer rounded-full px-4 text-left text-[0.9375rem] transition-colors duration-200 lg:min-h-10',
                selected === part.id ? 'bg-foreground font-medium text-background' : 'text-foreground hover:bg-foreground/10',
              )}
            >
              {part.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
