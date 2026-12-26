export const CAMERA_STEPS = [
  { title: 'The lens comes off in order', body: 'Hood, front rings, then glass. Every ring you turn carries a piece of glass forward or back.' },
  { title: 'The shell lets go', body: 'Grip, viewfinder housing and side doors lift away. They’re covers: none of them touches the image.' },
  { title: 'The picture-making part', body: 'Shutter in front, sensor behind it, and a circuit board that takes over the moment light arrives.' },
  { title: 'Power, from below', body: 'The battery drops out of the base with its tray and door. It sits low, right where the grip is.' },
] as const

export const PHONE_STEPS = [
  { title: 'The shell lifts off', body: 'One orange piece carries the raised shelf and the lens openings. Nothing on it moves.' },
  { title: 'Cameras and a copper coil', body: 'Three lenses share one bracket. Below them, a flat winding picks up charge through the back.' },
  { title: 'Board on top, battery below', body: 'Everything that thinks is packed into the top third. The battery takes nearly all the rest.' },
  { title: 'Shields, heat and edge', body: 'Metal plates cover the chips, a copper sheet spreads their heat, and the frame closes around it all.' },
] as const

export const JOBS = [
  { name: 'Gather light', camera: 'One wide lens, with its glass spread out along a barrel.', phone: 'Three small lenses side by side, each one fixed to its own spot.' },
  { name: 'Catch it', camera: 'One large sensor right behind the mount.', phone: 'A small sensor under each lens, hidden inside the camera block.' },
  { name: 'Change the view', camera: 'You turn a ring, and glass slides along the axis.', phone: 'You tap, and a different lens takes over.' },
  { name: 'Work it out', camera: 'A green board tucked in behind the sensor.', phone: 'A black board packed into the top third.' },
  { name: 'Stay powered', camera: 'A block you can swap in seconds, through a door in the base.', phone: 'A slab that fills most of the case and stays put.' },
  { name: 'Lose heat', camera: 'A metal plate over the board, with a big body around it.', phone: 'A copper sheet almost as tall as the phone.' },
] as const
