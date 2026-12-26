'use client'

import { useUi } from '@/lib/store'

/** Says what is happening while the models arrive, and what to do if they can't. */
export function StageStatus() {
  const ready = useUi((s) => s.modelsReady)
  const webgl = useUi((s) => s.webgl)

  if (webgl === 'missing') {
    return (
      <div className="mt-10 max-w-3xl">
        <p className="max-w-[60ch] text-muted">
          This browser can’t show the 3D models, so here are the two reference pictures instead. Every part is described below. To see it in 3D, turn on hardware acceleration or open the page in another browser.
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/reference/camera.webp" width={1536} height={1024} alt="Exploded mirrorless camera with its zoom lens" className="h-auto w-full mix-blend-multiply" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/reference/phone.webp" width={1536} height={1024} alt="Exploded orange phone" className="h-auto w-full mix-blend-multiply" />
        </div>
      </div>
    )
  }
  return (
    <p role="status" className="mt-6 h-6 text-sm text-muted transition-opacity duration-500" style={{ opacity: ready ? 0 : 1 }}>
      {ready ? '' : 'Setting up the models…'}
    </p>
  )
}
