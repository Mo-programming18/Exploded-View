'use client'

import { ToggleGroup as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

export function ToggleGroup({ className, ...props }: ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root className={cn('inline-flex rounded-full border border-foreground/30 p-1', className)} {...props} />
}

export function ToggleGroupItem({ className, ...props }: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      className={cn(
        'h-11 cursor-pointer rounded-full px-5 text-sm font-medium outline-none transition-colors duration-200 hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring data-[state=on]:bg-foreground data-[state=on]:text-background',
        className,
      )}
      {...props}
    />
  )
}
