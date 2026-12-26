# Two cameras, taken apart

A scroll-driven 3D site: a mirrorless camera and an orange phone open up, part by part, and close again.

## Run it

    npm install
    npm run dev        # http://localhost:3100
    npm run build
    npm run typecheck

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data/direction.ts` | The shot list: camera angle, framing and explode amount per section, with overrides for narrow screens |
| `src/data/parts.ts` | Every part: name, note, seen or assumed, how it travels, where its label sits |
| `src/data/copy.ts` | Step texts and the comparison table |
| `src/lib/timeline.ts` | Builds one GSAP timeline from the shot list; one second is one pixel of scroll |
| `src/lib/transport.ts` | Play, pause, reset and the slider |
| `src/components/scene/` | The 3D scene: rig, lights, materials, products, light rays |
| `src/components/site/` | Page interface: header, labels, part card, controls, workbench |
| `public/models/` | The two models, one node per part |

## Changing a model

The models were made in 3D Builds. Export every part as STL with a `parts.json`, then run:

    npm run models -- <export folder> camera

(or `phone`). Part names link the model to `parts.ts`, and `scripts/surfaces.mjs` decides how each one takes light.

## Seen and assumed

Each product was modelled from one picture. Parts marked `assumed` in `parts.ts` are our reading of it, and the site says so on the part's card. Dimensions are estimates, not specifications.

Canon, Apple and their product names belong to their owners. Check that you may use the names, logos and the pictures in `public/reference/` before publishing the site.
