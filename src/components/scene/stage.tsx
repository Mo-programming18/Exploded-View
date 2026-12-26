'use client'

import dynamic from 'next/dynamic'
import { Component, useEffect, type ReactNode } from 'react'

import { setUi, useUi } from '@/lib/store'
import { hasWebGL } from './quality'

const StageCanvas = dynamic(() => import('./stage-canvas'), { ssr: false })

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { setUi({ webgl: 'missing' }) }
  render() { return this.state.failed ? null : this.props.children }
}

const CAMERA_SECTIONS = ['camera', 'surfaces', 'open-camera']
const PHONE_SECTIONS = ['phone', 'finish', 'open-phone']

/** Without WebGL the reference pictures hold the stage while the text scrolls. */
function ReferenceStage() {
  const section = useUi((s) => s.section)
  const product = useUi((s) => s.product)
  const shown = section === 'workbench' ? product
    : CAMERA_SECTIONS.includes(section) ? 'camera'
    : PHONE_SECTIONS.includes(section) ? 'phone' : null
  const left = section === 'surfaces' || section === 'finish'

  return (['camera', 'phone'] as const).map((id) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={id}
      src={`/reference/${id}.webp`}
      width={1536}
      height={1024}
      alt=""
      className={`absolute inset-x-[5%] top-[14%] h-auto w-[90%] transition-opacity duration-300 lg:top-1/2 lg:w-[58%] lg:-translate-y-1/2 ${left ? 'lg:left-[4%] lg:right-auto' : 'lg:left-auto lg:right-[4%]'}`}
      style={{ opacity: shown === id ? 1 : 0 }}
    />
  ))
}

/** The one fixed canvas behind the whole page. */
export function Stage() {
  const webgl = useUi((s) => s.webgl)
  const ready = useUi((s) => s.modelsReady)

  useEffect(() => setUi({ webgl: hasWebGL() ? 'ok' : 'missing' }), [])

  return (
    <div className="fixed inset-0 -z-10 h-lvh" aria-hidden="true">
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
        {webgl === 'ok' && <SceneBoundary><StageCanvas /></SceneBoundary>}
      </div>
      {webgl === 'missing' && <ReferenceStage />}
    </div>
  )
}
