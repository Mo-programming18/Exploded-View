import { OFFSTAGE, type Pose } from '@/lib/stage'

/**
 * The shot list. `from` and `to` are viewport heights after the section's top
 * reaches the top of the window (negative while it is still coming in).
 */
export interface Move {
  section: string
  from: number
  to: number
  pose: Partial<Pose>
  /** Overrides for narrow or portrait windows. */
  compact?: Partial<Pose>
  ease?: string
}

const TEXT_LEFT: Partial<Pose> = { rx: 0.2, rw: 0.56, rh: 0.84, ry: 0 }
const TEXT_RIGHT: Partial<Pose> = { rx: -0.2, rw: 0.56, rh: 0.84, ry: 0 }
const FULL: Partial<Pose> = { rx: 0.13, rw: 0.7, rh: 0.76, ry: -0.01 }
const UPPER: Partial<Pose> = { rx: 0, rw: 0.94, rh: 0.44, ry: -0.2 }

/** Length in viewport heights of each exploded sequence, including its last screen. */
export const OPEN_HEIGHT = 6.6
/** Scroll position at which each step has settled, and the explode amount there. */
export const STEPS = [
  { at: 0.7, value: 0.25 },
  { at: 1.9, value: 0.5 },
  { at: 3.1, value: 0.75 },
  { at: 4.3, value: 1 },
] as const
/** Scroll over which a step's parts travel; the rest of the gap is a pause. */
export const TRAVEL = 0.75

const open = (section: string, key: 'camE' | 'phE', shots: Partial<Pose>[], compact: Partial<Pose>[]): Move[] =>
  STEPS.map((step, i) => ({
    section,
    from: step.at - TRAVEL,
    to: step.at,
    pose: { [key]: step.value, ...FULL, ...shots[i] },
    compact: { ...UPPER, ...compact[i] },
  }))

export const MOVES: Move[] = [
  // Camera, closed.
  { section: 'camera', from: -1, to: 0, pose: { az: 62, el: 6, spanW: 2.7, spanH: 1.7, tz: 0.7, ...TEXT_LEFT }, compact: UPPER },
  { section: 'surfaces', from: -1, to: 0, pose: { az: 26, el: 12, spanW: 2.1, spanH: 1.7, tx: 0, tz: 1.05, dof: 1, ...TEXT_RIGHT }, compact: UPPER },
  { section: 'surfaces', from: 0, to: 0.7, pose: { az: 66, el: 22, tx: 0.1, tz: 0.75, spanW: 2.3, spanH: 1.5 }, compact: { spanW: 3 } },

  // Camera, opening.
  ...open(
    'open-camera',
    'camE',
    [
      { az: 58, el: 12, tx: 0, ty: 0, tz: 1.9, spanW: 5, spanH: 2.2, dof: 0 },
      { az: 48, el: 14, tx: 0, ty: 0.1, tz: 1.5, spanW: 5.4, spanH: 3 },
      { az: 40, el: 14, tx: 0.2, ty: 0, tz: 0.9, spanW: 5.4, spanH: 3.2 },
      { az: 54, el: 14, tx: 0, ty: 0, tz: 1.3, spanW: 6, spanH: 3.6 },
    ],
    [
      { az: 40, spanW: 4.5, rh: 0.5, ry: -0.15 },
      { az: 36, spanW: 4.8, rh: 0.5, ry: -0.13 },
      { az: 36, spanW: 5.2, rh: 0.5, ry: -0.14 },
      { az: 40, tz: 1.1, spanW: 5.7, rh: 0.5, ry: -0.15 },
    ],
  ),

  // Down the barrel.
  { section: 'light', from: -1.1, to: 0, pose: { camE: 0.75, az: 82, el: 3, tx: 0, ty: 0, tz: 1.9, spanW: 5.2, spanH: 1.7, dark: 1, rx: 0, rw: 0.92, rh: 0.7, ry: -0.1 }, compact: { ...UPPER, spanW: 4.6 } },
  { section: 'light', from: 0, to: 1.2, pose: { light: 1 }, ease: 'none' },
  { section: 'light', from: 1.25, to: 2.1, pose: { camE: 0, dark: 0, light: 1, az: 30, el: 8, tz: 0.45, spanW: 2.7, spanH: 1.8 } },

  // Paper change: the camera leaves as the second roll comes down.
  { section: 'phone', from: -0.95, to: -0.1, pose: { paper: 1 }, ease: 'none' },
  { section: 'phone', from: -1, to: -0.35, pose: { camX: -OFFSTAGE, light: 0 }, ease: 'power2.in' },
  { section: 'phone', from: -0.6, to: 0.1, pose: { phX: 0, az: 26, el: 5, tx: 0, ty: 0, tz: 0, spanW: 1.3, spanH: 1.75, ...TEXT_LEFT }, compact: UPPER, ease: 'power2.out' },
  { section: 'finish', from: -1, to: 0, pose: { az: 38, el: 16, ty: 0.42, tx: -0.05, spanW: 1.5, spanH: 1.15, dof: 1, ...TEXT_RIGHT }, compact: { ...UPPER, spanH: 1.8, ty: 0 } },
  { section: 'finish', from: 0, to: 0.7, pose: { az: 68, el: 10, ty: 0.3 }, compact: { ty: 0 } },

  // Phone, opening.
  ...open(
    'open-phone',
    'phE',
    [
      { az: 44, el: 8, tx: 0, ty: 0, tz: 0.5, spanW: 2.3, spanH: 1.8, dof: 0 },
      { az: 40, el: 8, tz: 0.7, spanW: 2.9, spanH: 1.8 },
      { az: 46, el: 9, tz: 0.7, spanW: 3.2, spanH: 1.9 },
      { az: 50, el: 9, tz: 0.6, spanW: 3.9, spanH: 2 },
    ],
    [{}, { az: 34, spanW: 2.4 }, { az: 38, spanW: 2.7 }, { az: 36, el: 12, tz: 0.25, spanW: 3.1, rh: 0.5, ry: -0.16 }],
  ),

  // Both, side by side behind the table.
  { section: 'jobs', from: -1, to: 0, pose: { phE: 0, az: 20, el: 6, tz: 0.2, spanW: 3.6, spanH: 2, camX: -OFFSTAGE, phX: OFFSTAGE, paper: 1, dof: 0 } },

  // Workbench.
  { section: 'workbench', from: -1, to: -0.15, pose: { bench: 1, paper: 0, az: 50, el: 12, tx: 0, ty: 0, tz: 1.3, spanW: 6, spanH: 3.2, rx: 0.14, rw: 0.7, rh: 0.7, ry: -0.02 }, compact: { ...UPPER, rh: 0.5, ry: -0.08 } },

  // Finale.
  { section: 'end', from: -1, to: -0.1, pose: { bench: 0, camE: 0, phE: 0, camX: -0.62, phX: 1.15, camRy: 16, phRy: -14, az: 14, el: 8, tx: 0.2, ty: 0, tz: 0.2, spanW: 3.5, spanH: 2, rx: 0, rw: 0.86, rh: 0.6, ry: -0.13 }, compact: { ...UPPER, rh: 0.4 } },
]
