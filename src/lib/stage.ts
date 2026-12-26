/**
 * Everything the camera crew needs to know, as plain numbers. The scroll
 * timeline writes `target`; the render loop eases `current` towards it.
 */
export interface Pose {
  /** Viewer position around the subject, degrees. 0 looks at its front. */
  az: number
  el: number
  /** Size of the world that must fit the frame region, in decimetres. */
  spanW: number
  spanH: number
  tx: number
  ty: number
  tz: number
  /** Frame region the subject sits in: centre offset and size, as viewport fractions. */
  rx: number
  ry: number
  rw: number
  rh: number
  /** Explode amounts. */
  camE: number
  phE: number
  /** Where each product stands. */
  camX: number
  phX: number
  camRy: number
  phRy: number
  /** Backdrop: 0 is the first paper, 1 the second. */
  paper: number
  /** 1 is lights out, for the look inside the lens. */
  dark: number
  /** Light travelling along the lens axis, 0..1. */
  light: number
  dof: number
  bench: number
}

export type PoseKey = keyof Pose

export const OFFSTAGE = 11

export const START: Pose = {
  az: 34, el: 9, spanW: 2.5, spanH: 1.75, tx: 0, ty: 0, tz: 0.45,
  rx: 0, ry: 0, rw: 1, rh: 1,
  camE: 0, phE: 0, camX: 0, phX: OFFSTAGE, camRy: 0, phRy: 0,
  paper: 0, dark: 0, light: 0, dof: 0, bench: 0,
}

export const target: Pose = { ...START }
export const current: Pose = { ...START }

/** What the visitor adds by hand on top of the scripted camera. */
export const hand = { yaw: 0, pitch: 0, zoom: 1, down: false }

/** Exploded amount owned by the workbench controls. */
export const bench = { explode: 0.6 }

/** Projected anchors for the label layer: x, y in CSS pixels and whether it is in frame. */
export interface Anchor { x: number; y: number; visible: boolean }
export const anchors = new Map<string, Anchor>()
