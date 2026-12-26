import { ArrowDown } from 'lucide-react'

import { Stage } from '@/components/scene/stage'
import { Director } from '@/components/site/director'
import { Header } from '@/components/site/header'
import { HeroTitle } from '@/components/site/hero-title'
import { Labels } from '@/components/site/labels'
import { StageStatus } from '@/components/site/loading'
import { OpeningText } from '@/components/site/opening-text'
import { PartCard } from '@/components/site/part-card'
import { TransportBar } from '@/components/site/transport-bar'
import { WorkbenchHint, WorkbenchPanel } from '@/components/site/workbench-panel'
import { Button } from '@/components/ui/button'
import { CAMERA_STEPS, JOBS, PHONE_STEPS } from '@/data/copy'
import { OPEN_HEIGHT } from '@/data/direction'

const side = 'arrive max-w-[25rem] max-lg:max-w-[34rem]'
const heading = 'display text-[clamp(2.25rem,4.6vw,4rem)]'

/** A screen where the product takes one side and the words take the other. */
function Beat({ id, title, children, align = 'left', tall = false }: {
  id: string; title: string; children: React.ReactNode; align?: 'left' | 'right'; tall?: boolean
}) {
  return (
    <section
      id={id}
      className={tall ? 'min-h-[180svh]' : 'min-h-[115svh]'}
    >
      <div className={`gutter flex h-svh items-end pb-10 lg:items-center lg:pb-0 ${align === 'right' ? 'lg:justify-end' : ''} ${tall ? 'sticky top-0' : ''}`}>
      <div className={tall ? side.replace('arrive ', '') : side}>
        <h2 className={heading} style={{ '--open': 0.3 } as React.CSSProperties}>{title}</h2>
        <div className="mt-5 space-y-4 text-muted">{children}</div>
      </div>
      </div>
    </section>
  )
}

export default function Page() {
  return (
    <>
      <a href="#camera" className="fixed left-4 top-2 z-50 -translate-y-20 rounded-full bg-foreground px-5 py-3 text-background focus:translate-y-0">Skip to content</a>
      <Director />
      <Stage />
      <Header />
      <Labels />
      <PartCard />
      <TransportBar />

      <main className="relative z-10">
        <section id="top" className="gutter flex min-h-svh flex-col justify-end pb-10 lg:pb-14">
          <HeroTitle />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-[30rem] text-lg leading-snug">
              One has a lens as long as your hand. The other hides three behind a sheet of orange metal. Scroll to open them both.
            </p>
            <Button asChild><a href="#camera">Start with the camera <ArrowDown /></a></Button>
          </div>
          <StageStatus />
        </section>

        <Beat id="camera" title="Everything sits on one line">
          <p>Hood, glass, mount, shutter, sensor. They share a single axis, and the rest of the body exists to hold that axis steady, feed it power and give you somewhere to put your hands.</p>
        </Beat>

        <Beat id="surfaces" title="Every surface has a job" align="right" tall>
          <p>The petals of the hood block stray light at the sides and leave the corners of the frame clear. The ribs on the zoom ring are for fingers that can’t look down.</p>
          <p>Grained covering wraps the grip, bare steel rings the mount, and one red dot shows where the lens lines up.</p>
        </Beat>

        <section id="open-camera" style={{ height: `${OPEN_HEIGHT * 100}svh` }}>
          <OpeningText section="open-camera" heading="Opening the camera" steps={CAMERA_STEPS} />
        </section>

        <section id="light" className="lights-out relative min-h-[320svh] text-foreground">
          <div className="gutter sticky top-0 flex h-svh items-end pb-16">
            <div className="flex w-full flex-wrap items-end justify-between gap-x-16 gap-y-4">
              <h2 className={`${heading} max-w-[11em]`} style={{ '--open': 0.6 } as React.CSSProperties}>All of it, for this</h2>
              <p className="max-w-[27rem] text-muted">Light comes in wide at the hood. Each piece of glass bends it a little more, until it lands on a rectangle smaller than a playing card.</p>
            </div>
          </div>
        </section>

        <Beat id="phone" title="Now do it in a pocket">
          <p>Same job, no room. There’s nowhere to put a long lens, so this one uses three short ones, and stacks everything else in flat layers behind them.</p>
        </Beat>

        <Beat id="finish" title="One color, three depths" align="right" tall>
          <p>The back is one orange shell with a raised shelf across the top. The shelf buys depth, and the three lenses use all of it.</p>
          <p>Below it, a second panel sits flush in its own outline. That’s the window the charging coil works through.</p>
        </Beat>

        <section id="open-phone" style={{ height: `${OPEN_HEIGHT * 100}svh` }}>
          <OpeningText section="open-phone" heading="Opening the phone" steps={PHONE_STEPS} />
        </section>

        <section id="jobs" className="gutter relative py-28 lg:py-40">
          <h2 className={`${heading} max-w-[12em]`} style={{ '--open': 0.5 } as React.CSSProperties}>The same jobs, done twice</h2>
          <table className="mt-14 w-full border-collapse text-left max-md:block">
            <thead className="max-md:sr-only">
              <tr className="border-b-2 border-foreground">
                <th scope="col" className="w-[24%] pb-3 pr-6 font-semibold">Job</th>
                <th scope="col" className="w-[38%] pb-3 pr-6 font-semibold">Camera</th>
                <th scope="col" className="pb-3 font-semibold">Phone</th>
              </tr>
            </thead>
            <tbody className="max-md:block">
              {JOBS.map((job) => (
                <tr key={job.name} className="border-b border-foreground/25 align-top max-md:block max-md:py-6">
                  <th scope="row" className="py-6 pr-6 text-xl font-semibold leading-tight max-md:block max-md:p-0 max-md:pb-3">{job.name}</th>
                  <td className="py-6 pr-6 max-md:block max-md:p-0 max-md:pb-2"><span className="font-semibold md:hidden">Camera: </span>{job.camera}</td>
                  <td className="py-6 max-md:block max-md:p-0"><span className="font-semibold md:hidden">Phone: </span>{job.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="workbench" className="gutter pointer-events-none relative flex min-h-[130svh] flex-col">
          <div className="sticky top-0 flex h-svh flex-col justify-between pb-24 pt-20 lg:justify-start lg:pt-24">
            <div className="max-w-[22rem]">
              <h2 className={heading} style={{ '--open': 0.8 } as React.CSSProperties}>Your turn</h2>
              <WorkbenchHint />
            </div>
            <div className="lg:mt-6 lg:max-w-[22rem]"><WorkbenchPanel /></div>
          </div>
        </section>

        <section id="end" className="gutter flex min-h-[125svh] flex-col justify-end pb-10">
          <h2 className="display text-[clamp(3rem,7.4vw,6rem)]" style={{ '--open': 0 } as React.CSSProperties}>Back together</h2>
          <footer className="mt-10 grid gap-x-12 gap-y-6 border-t border-foreground/30 pt-6 text-[0.9375rem] leading-normal text-muted md:grid-cols-[1.3fr_1.3fr_auto]">
            <p>Both models were built from one reference picture each. Outsides, layers and visible parts follow those pictures. Sizes, hidden faces and anything marked as a guess are our own.</p>
            <p>An independent study. It isn’t made, sponsored or approved by Canon or Apple, whose names belong to them.</p>
            <a href="#top" className="flex h-11 items-center font-medium text-foreground underline underline-offset-4">Back to the start</a>
          </footer>
        </section>
      </main>
    </>
  )
}
