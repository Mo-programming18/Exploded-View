export type ProductId = 'camera' | 'phone'

/** Offset in decimetres: x to the camera's left hand side, y up, z out through the lens or the phone's back. */
type Vec = [number, number, number]

export interface PartInfo {
  id: string
  label: string
  note: string
  /** Whether the reference picture shows this part clearly. */
  evidence: 'seen' | 'assumed'
  /** Which stop of the exploded sequence introduces it. */
  step: number
  labelled?: boolean
  /** Label side and leader length, as a share of the window height. */
  below?: boolean
  reach: number
  /** Puts the label beside the part instead: distance as a share of the window width. */
  aside?: number
  /** Modelled pieces that belong to it; the first one carries the label. */
  pieces: string[]
  travel: Vec
  /** Slice of the 0..1 explode amount over which it travels. */
  window: [number, number]
  /** Extra travel for single pieces, on top of the part's own. */
  extra?: Record<string, Vec>
}

const CAMERA: PartInfo[] = [
  // The lens, front to back.
  { id: 'cam-hood', label: 'Petal hood', note: 'Shades the front glass. The petals are cut back at the corners so they stay out of the picture.', evidence: 'seen', step: 0, labelled: true, reach: 0.08, pieces: ['lens_hood', 'hood_mark'], travel: [0, 0, 2.75], window: [0, 0.17] },
  { id: 'cam-front-glass', label: 'Front glass', note: 'The widest piece of glass, held in its own ring. Its amber tint is a coating that cuts reflections.', evidence: 'seen', step: 0, labelled: true, below: true, reach: 0.08, pieces: ['front_element', 'front_ring'], travel: [0, 0, 2.38], window: [0.015, 0.18] },
  { id: 'cam-second-glass', label: 'Second and third glass', note: 'Two more elements in a slim ring. Spacing them along the axis is what lets the lens focus and zoom.', evidence: 'seen', step: 0, labelled: true, reach: 0.08, pieces: ['second_element', 'filter_ring', 'third_element'], travel: [0, 0, 2.08], window: [0.03, 0.19], extra: { third_element: [0, 0, -0.26] } },
  { id: 'cam-zoom', label: 'Zoom ring', note: 'The ribbed barrel you turn. Its scale is printed at the back edge, where you can see it from above.', evidence: 'seen', step: 0, labelled: true, below: true, reach: 0.09, pieces: ['zoom_barrel', 'zoom_scale', 'fourth_element', 'zoom_group_cell'], travel: [0, 0, 1.36], window: [0.05, 0.21] },
  { id: 'cam-switches', label: 'Stabilizer switches', note: 'A short barrel with two switches on its side. The lettering in the picture reads “Stabilizer on/off”.', evidence: 'seen', step: 0, labelled: true, reach: 0.09, pieces: ['switch_barrel', 'lens_switches', 'switch_marks', 'fifth_element'], travel: [0, 0, 1.12], window: [0.07, 0.22], extra: { fifth_element: [0, 0, 0.08] } },
  { id: 'cam-motor', label: 'Copper windings', note: 'Coils wound around the barrel, with orange flexible circuits feeding them. We read them as the motor that moves the glass.', evidence: 'assumed', step: 0, labelled: true, below: true, reach: 0.09, pieces: ['main_coil', 'front_coil', 'chrome_sleeve', 'upper_clamp', 'upper_flex', 'lower_clamp', 'lower_flex', 'helicoid'], travel: [0, 0, 0.72], window: [0.09, 0.235], extra: { upper_clamp: [0, 0.12, 0], upper_flex: [0, 0.12, 0], lower_clamp: [0, -0.12, 0], lower_flex: [0, -0.12, 0] } },
  { id: 'cam-lens-mount', label: 'Lens mount', note: 'The back of the lens: stacked metal rings that lock into the body and keep the glass square to the sensor.', evidence: 'seen', step: 0, reach: 0.08, pieces: ['silver_ring', 'rear_ring', 'motor_base', 'brass_ring', 'lens_mount', 'rear_cell', 'rear_element'], travel: [0, 0, 0.4], window: [0.11, 0.25], extra: { rear_ring: [0, 0, 0.06], lens_mount: [0, 0, -0.08], rear_cell: [0, 0, -0.08], rear_element: [0, 0, -0.08] } },

  // The shell.
  { id: 'cam-grip', label: 'Grip and top controls', note: 'The handle, with the shutter button, dials and a small display on top.', evidence: 'seen', step: 1, labelled: true, reach: 0.08, pieces: ['grip', 'top_plate', 'shutter_button', 'front_dial', 'rear_dial', 'top_display', 'top_display_glass', 'top_buttons'], travel: [-0.95, 0.3, 0.1], window: [0.26, 0.44] },
  { id: 'cam-finder-cover', label: 'Viewfinder housing', note: 'The peak of the body, carrying the maker’s name in front and a flash shoe on top.', evidence: 'seen', step: 1, labelled: true, reach: 0.07, pieces: ['finder_cover', 'finder_mark', 'hot_shoe', 'shoe_rails', 'shoe_contacts'], travel: [0, 0.78, 0], window: [0.28, 0.45] },
  { id: 'cam-finder', label: 'Electronic viewfinder', note: 'A tiny screen, a board and two small lenses, lined up behind the eyecup you look into.', evidence: 'seen', step: 1, labelled: true, reach: 0.07, pieces: ['finder_housing', 'finder_module', 'finder_flex', 'finder_display', 'finder_display_glass', 'finder_board', 'finder_lens_1', 'finder_lens_2', 'eyecup'], travel: [0.12, 0.62, -0.75], window: [0.3, 0.48], extra: { finder_module: [0, -0.12, 0.42], finder_flex: [0, -0.12, 0.42], finder_display: [0, 0, 0.18], finder_display_glass: [0, 0, 0.18], finder_board: [0, 0, 0.09], finder_lens_1: [0, 0, -0.16], finder_lens_2: [0, 0, -0.28], eyecup: [0, 0, -0.42] } },
  { id: 'cam-dial', label: 'Mode dial', note: 'A knurled wheel with its click plate and steel bracket underneath.', evidence: 'seen', step: 1, labelled: true, reach: 0.01, aside: -0.075, pieces: ['mode_dial', 'dial_plate', 'dial_bracket'], travel: [0.3, 0.5, 0], window: [0.31, 0.48], extra: { dial_plate: [0, -0.12, 0], dial_bracket: [0.05, -0.22, 0] } },
  { id: 'cam-ports', label: 'Port door', note: 'Covers the sockets. It’s embossed with the names of what’s behind it: microphone, USB and HDMI.', evidence: 'seen', step: 1, labelled: true, below: true, reach: 0.08, pieces: ['port_door', 'port_marks', 'port_frame'], travel: [0.98, 0, -0.05], window: [0.3, 0.48], extra: { port_frame: [-0.22, 0, 0] } },
  { id: 'cam-strap', label: 'Strap ring', note: 'A steel ring with a small protector, so the metal doesn’t scratch the body.', evidence: 'seen', step: 1, reach: 0.07, pieces: ['strap_ring', 'strap_post', 'strap_tab'], travel: [1.15, 0.2, -0.1], window: [0.33, 0.5] },
  { id: 'cam-body', label: 'Body shell', note: 'Two halves that close around the chassis. The front half carries the model badge and the grained covering.', evidence: 'seen', step: 1, reach: 0.07, pieces: ['front_body', 'model_mark', 'front_leather', 'lens_release', 'preview_button'], travel: [0, 0, 0], window: [0.26, 0.45] },
  { id: 'cam-back', label: 'Back and screen', note: 'The rear half of the shell with the main screen. The picture only shows the front, so the layout here is ours.', evidence: 'assumed', step: 1, reach: 0.08, pieces: ['rear_body', 'rear_screen', 'rear_screen_glass', 'rear_controls'], travel: [0, 0, -1.7], window: [0.3, 0.5], extra: { rear_screen: [0, 0, -0.2], rear_screen_glass: [0, 0, -0.24] } },

  // What makes the picture.
  { id: 'cam-shutter', label: 'Shutter', note: 'Thin blades in a frame. They uncover the sensor for exactly as long as the picture needs.', evidence: 'seen', step: 2, labelled: true, below: true, reach: 0.08, pieces: ['shutter_frame', 'shutter_blade_1', 'shutter_blade_2', 'shutter_blade_3', 'shutter_flex'], travel: [0, -0.8, 2.2], window: [0.52, 0.7] },
  { id: 'cam-sensor', label: 'Image sensor', note: 'Where the light ends up. The rainbow is a reflection off its surface, not a color it was given.', evidence: 'seen', step: 2, labelled: true, reach: 0.1, pieces: ['sensor', 'sensor_frame', 'sensor_glass'], travel: [0, 0, 0.14], window: [0.53, 0.72], extra: { sensor_glass: [0, 0, 0.1] } },
  { id: 'cam-mount', label: 'Body mount', note: 'A steel ring with a red dot for lining up the lens, and gold pins that let the two halves talk.', evidence: 'seen', step: 2, labelled: true, below: true, reach: 0.09, pieces: ['mount_ring', 'mount_screws', 'index_dot', 'mount_contacts', 'contact_pins', 'contact_flex', 'spring_latch'], travel: [0, 0, 0.02], window: [0.5, 0.7] },
  { id: 'cam-board', label: 'Main board', note: 'Turns what the sensor measured into a picture. Green board, dark chips, and a socket for every cable in the body.', evidence: 'seen', step: 2, labelled: true, reach: 0.08, pieces: ['main_board', 'board_chips', 'board_parts', 'side_flex'], travel: [0.95, 0, -0.75], window: [0.54, 0.74] },
  { id: 'cam-heat', label: 'Heat plate', note: 'A metal plate that pulls warmth off the board and spreads it into the body.', evidence: 'assumed', step: 2, labelled: true, below: true, reach: 0.08, pieces: ['heat_spreader', 'side_bracket'], travel: [1.05, -0.05, -0.45], window: [0.55, 0.75], extra: { side_bracket: [0.02, -0.05, 0.25] } },
  { id: 'cam-chassis', label: 'Inner chassis', note: 'The frame everything else is screwed to. You never see it, and nothing lines up without it.', evidence: 'seen', step: 2, reach: 0.08, pieces: ['chassis', 'chassis_bridge', 'foot_rail'], travel: [0, 0, 0], window: [0.5, 0.75], extra: { chassis_bridge: [0, 0.2, 0] } },

  // Power.
  { id: 'cam-battery', label: 'Battery', note: 'A swappable block. It’s the heaviest single thing inside the body.', evidence: 'seen', step: 3, labelled: true, below: true, reach: 0.02, aside: -0.1, pieces: ['battery', 'battery_marks'], travel: [0.35, -1.0, 0.1], window: [0.78, 0.96] },
  { id: 'cam-tray', label: 'Battery tray', note: 'Guides the battery in and presses it against the contacts.', evidence: 'seen', step: 3, labelled: true, below: true, reach: 0.02, aside: -0.09, pieces: ['battery_tray', 'battery_flex'], travel: [-0.1, -0.62, 0.15], window: [0.77, 0.94] },
  { id: 'cam-base', label: 'Bottom plate', note: 'Closes the body from below. The threaded steel hole is for a tripod.', evidence: 'seen', step: 3, labelled: true, below: true, reach: 0.07, pieces: ['bottom_plate', 'tripod_bush'], travel: [0.05, -1.25, 0.1], window: [0.76, 0.97] },
  { id: 'cam-card', label: 'Card door', note: 'A small door with gold contacts. We read it as the memory card slot.', evidence: 'assumed', step: 3, labelled: true, reach: 0, aside: 0.08, pieces: ['card_door', 'card_door_contacts'], travel: [0.75, -0.95, -0.05], window: [0.8, 1] },
]

const PHONE: PartInfo[] = [
  { id: 'ph-shell', label: 'Orange shell', note: 'One piece of metal with a raised shelf across the top and an opening for every lens.', evidence: 'seen', step: 0, labelled: true, reach: 0.07, pieces: ['back_shell', 'back_panel', 'back_logo'], travel: [0, 0, 1.75], window: [0, 0.24] },
  { id: 'ph-rings', label: 'Lens rings', note: 'Orange metal collars that keep the lens glass from touching the table.', evidence: 'seen', step: 0, labelled: true, below: true, reach: 0.10, pieces: ['camera_rings'], travel: [0, 0, 1.95], window: [0, 0.24] },
  { id: 'ph-cameras', label: 'Three cameras', note: 'Three lenses on one steel bracket, so they can’t drift out of line with each other.', evidence: 'seen', step: 1, labelled: true, reach: 0.07, pieces: ['camera_barrels', 'camera_elements', 'camera_bracket', 'camera_sensor_box', 'camera_flex', 'camera_contacts', 'flash', 'depth_sensor'], travel: [0, 0, 1.2], window: [0.27, 0.48] },
  { id: 'ph-frame', label: 'Mid frame', note: 'An orange plate with cut-outs and screw posts. It holds the coil on one side and the electronics on the other.', evidence: 'seen', step: 1, labelled: true, reach: 0.07, pieces: ['mid_frame', 'mid_frame_posts', 'mid_frame_brackets', 'speaker_modules', 'bottom_contacts'], travel: [0, 0, 0.66], window: [0.25, 0.46] },
  { id: 'ph-coil', label: 'Charging coil', note: 'A flat spiral of copper inside a ring of magnets. It takes power from a charger through the back panel.', evidence: 'seen', step: 1, labelled: true, below: true, reach: 0.25, pieces: ['coil_winding', 'coil_magnets', 'coil_ferrite', 'coil_pin'], travel: [0, 0, 0.78], window: [0.27, 0.49] },
  { id: 'ph-processor', label: 'Processor', note: 'The chip that runs everything. The picture labels it A17 Pro.', evidence: 'seen', step: 2, labelled: true, reach: 0.20, pieces: ['processor', 'processor_label'], travel: [0, 0, 0.3], window: [0.52, 0.74] },
  { id: 'ph-board', label: 'Logic board', note: 'Chips, connectors and gold-edged contacts, packed into the space beside the cameras.', evidence: 'seen', step: 2, labelled: true, reach: 0.07, pieces: ['logic_board', 'board_chips', 'board_connectors', 'board_screws', 'board_gold', 'board_passives'], travel: [0, 0, 0.18], window: [0.5, 0.72] },
  { id: 'ph-battery', label: 'Battery', note: 'The largest thing inside. Its label warns against heating, crushing or taking it apart, and it means it.', evidence: 'seen', step: 2, labelled: true, below: true, reach: 0.10, pieces: ['battery', 'battery_label', 'battery_side'], travel: [0, 0, 0.18], window: [0.5, 0.72] },
  { id: 'ph-carrier', label: 'Electronics tray', note: 'A dark carrier behind the board and battery, with small modules and speakers along the bottom.', evidence: 'assumed', step: 2, reach: 0.08, pieces: ['chassis', 'lower_modules', 'lower_shield', 'lower_screws'], travel: [0, 0, 0.1], window: [0.5, 0.72] },
  { id: 'ph-shields', label: 'Shield plates', note: 'Dark covers with bright edges. They stop the electronics from interfering with the antennas.', evidence: 'seen', step: 3, labelled: true, reach: 0.07, pieces: ['shield_plate', 'shield_cans', 'shield_trim', 'shield_screws'], travel: [0, 0, -0.38], window: [0.62, 0.9] },
  { id: 'ph-heat', label: 'Copper heat sheet', note: 'Spreads warmth from the chips over nearly the full height of the phone.', evidence: 'seen', step: 3, labelled: true, below: true, reach: 0.10, pieces: ['heat_spreader'], travel: [0, 0, -0.74], window: [0.64, 0.93] },
  { id: 'ph-edge', label: 'Side frame', note: 'The band you hold. Thin lines across it separate the metal into antennas.', evidence: 'seen', step: 3, labelled: true, reach: 0.07, pieces: ['side_frame', 'antenna_bands', 'side_modules'], travel: [0, 0, -1.2], window: [0.6, 0.96] },
  { id: 'ph-buttons', label: 'Side buttons', note: 'Two orange keys, a steel bracket and two very small screws.', evidence: 'seen', step: 3, labelled: true, below: true, reach: 0.30, pieces: ['button_upper', 'button_lower', 'button_bracket', 'button_screws'], travel: [0.34, 0, -1.2], window: [0.62, 1], extra: { button_bracket: [-0.12, 0, 0], button_screws: [-0.06, 0, 0] } },
  { id: 'ph-screen', label: 'Screen', note: 'Glass, display and backing plate. The picture never shows this side, so it’s kept plain.', evidence: 'assumed', step: 3, labelled: true, reach: 0.07, pieces: ['screen_glass', 'screen_display', 'screen_panel'], travel: [0, 0, -1.75], window: [0.58, 1], extra: { screen_display: [0, 0, 0.08], screen_panel: [0, 0, 0.17] } },
]

const BY_PRODUCT: Record<ProductId, PartInfo[]> = { camera: CAMERA, phone: PHONE }
const ALL = [...CAMERA, ...PHONE]

export const partsOf = (id: ProductId) => BY_PRODUCT[id]
export const findPart = (partId: string) => ALL.find((part) => part.id === partId)

export interface Placement { partId: string | null; travel: Vec; from: number; to: number; lead: boolean; below: boolean }

/** Case screws are placed several times in the model as case_screw, case_screw_2… */
const SCREW: Placement = { partId: null, travel: [0.5, 0.45, -0.2], from: 0.26, to: 0.5, lead: false, below: false }

export function placementFor(id: ProductId, piece: string): Placement {
  const part = BY_PRODUCT[id].find((entry) => entry.pieces.includes(piece))
  if (!part) return piece.includes('screw') ? SCREW : { partId: null, travel: [0, 0, 0], from: 0, to: 1, lead: false, below: false }
  const extra = part.extra?.[piece] ?? [0, 0, 0]
  return {
    partId: part.id,
    travel: [part.travel[0] + extra[0], part.travel[1] + extra[1], part.travel[2] + extra[2]],
    from: part.window[0],
    to: part.window[1],
    lead: part.pieces[0] === piece,
    below: part.below ?? false,
  }
}

/**
 * Light through the fully opened camera: position along the axis and beam
 * radius, from the world to the sensor. Matches where the glass stands at 75%.
 */
export const LIGHT_PATH: [z: number, radius: number][] = [
  [6.6, 0.34], [3.77, 0.34], [3.39, 0.31], [3.02, 0.25], [2.44, 0.18], [2.0, 0.21], [0.57, 0.14], [0.1, 0.012],
]
/** The optical axis sits a little off the middle of the body. */
export const LIGHT_AXIS = [0.09, 0.04] as const
