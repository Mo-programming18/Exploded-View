/**
 * Turns the parts exported from 3D Builds (one STL each, plus parts.json) into
 * one compressed GLB per product. Every part stays its own node, so the site
 * can move it. Usage: npm run models -- <export folder> <camera|phone>
 */
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'

import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

import { SURFACES } from './surfaces.mjs'

const [folder, product] = process.argv.slice(2)
/** Where the model's own origin sits, in millimetres, so the subject is centred. */
const ORIGIN = { camera: [-9, 0, -4], phone: [0, 4.4, 75] }[product]
const SCALE = 0.01
const CREASE = Math.cos((32 * Math.PI) / 180)
const MAX_TRIANGLES = 26000

const parts = JSON.parse(await readFile(path.join(folder, 'parts.json'), 'utf8'))
const list = Array.isArray(parts) ? parts : parts.parts

function readStl(buffer) {
  const count = buffer.readUInt32LE(80)
  if (buffer.length !== 84 + count * 50) throw new Error('expected a binary STL')
  const out = new Float32Array(count * 9)
  for (let i = 0; i < count; i++)
    for (let v = 0; v < 9; v++) out[i * 9 + v] = buffer.readFloatLE(84 + i * 50 + 12 + v * 4)
  return out
}

/** CAD is Z up, front at -Y. The site is Y up, front at +Z. */
function toSite(points) {
  for (let i = 0; i < points.length; i += 3) {
    const [x, y, z] = [points[i] - ORIGIN[0], points[i + 1] - ORIGIN[1], points[i + 2] - ORIGIN[2]]
    points[i] = x * SCALE
    points[i + 1] = z * SCALE
    points[i + 2] = -y * SCALE
  }
  return points
}

/** Welds positions, then simplifies only parts that are over budget. */
function weld(points) {
  const index = new Uint32Array(points.length / 3)
  const seen = new Map()
  const unique = []
  for (let i = 0; i < index.length; i++) {
    const p = [points[i * 3], points[i * 3 + 1], points[i * 3 + 2]]
    const key = p.map((v) => Math.round(v * 1e5)).join()
    let at = seen.get(key)
    if (at === undefined) {
      seen.set(key, (at = unique.length / 3))
      unique.push(...p)
    }
    index[i] = at
  }
  let result = index
  if (index.length / 3 > MAX_TRIANGLES)
    [result] = MeshoptSimplifier.simplify(index, new Float32Array(unique), 3, MAX_TRIANGLES * 3, 0.004)
  return { index: result, position: new Float32Array(unique) }
}

/** Smooth across gentle angles, sharp across real edges. */
function crease({ index, position }) {
  const faces = index.length / 3
  const normals = new Float32Array(faces * 3)
  const around = new Map()
  for (let f = 0; f < faces; f++) {
    const [a, b, c] = [index[f * 3] * 3, index[f * 3 + 1] * 3, index[f * 3 + 2] * 3]
    const u = [0, 1, 2].map((k) => position[b + k] - position[a + k])
    const v = [0, 1, 2].map((k) => position[c + k] - position[a + k])
    normals[f * 3] = u[1] * v[2] - u[2] * v[1]
    normals[f * 3 + 1] = u[2] * v[0] - u[0] * v[2]
    normals[f * 3 + 2] = u[0] * v[1] - u[1] * v[0]
    for (let k = 0; k < 3; k++) {
      const vertex = index[f * 3 + k]
      if (!around.has(vertex)) around.set(vertex, [])
      around.get(vertex).push(f)
    }
  }
  const length = (f) => Math.hypot(normals[f * 3], normals[f * 3 + 1], normals[f * 3 + 2]) || 1e-20
  const outIndex = new Uint32Array(index.length)
  const seen = new Map()
  const outPosition = []
  const outNormal = []
  for (let f = 0; f < faces; f++) {
    const lf = length(f)
    for (let k = 0; k < 3; k++) {
      const vertex = index[f * 3 + k]
      const n = [0, 0, 0]
      for (const g of around.get(vertex)) {
        const dot = (normals[f * 3] * normals[g * 3] + normals[f * 3 + 1] * normals[g * 3 + 1] + normals[f * 3 + 2] * normals[g * 3 + 2]) / (lf * length(g))
        if (dot > CREASE) for (let j = 0; j < 3; j++) n[j] += normals[g * 3 + j]
      }
      const l = Math.hypot(...n) || 1
      const unit = n.map((value) => value / l)
      const key = `${vertex}|${unit.map((value) => Math.round(value * 200)).join()}`
      let at = seen.get(key)
      if (at === undefined) {
        seen.set(key, (at = outPosition.length / 3))
        outPosition.push(position[vertex * 3], position[vertex * 3 + 1], position[vertex * 3 + 2])
        outNormal.push(...unit)
      }
      outIndex[f * 3 + k] = at
    }
  }
  return { index: outIndex, position: new Float32Array(outPosition), normal: new Float32Array(outNormal) }
}

/** Flat front projection, used by the sensor's colour map. */
function frontUv(position) {
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity]
  for (let i = 0; i < position.length; i += 3) {
    x0 = Math.min(x0, position[i]); x1 = Math.max(x1, position[i])
    y0 = Math.min(y0, position[i + 1]); y1 = Math.max(y1, position[i + 1])
  }
  const uv = new Float32Array((position.length / 3) * 2)
  for (let i = 0; i < uv.length / 2; i++) {
    uv[i * 2] = (position[i * 3] - x0) / (x1 - x0)
    uv[i * 2 + 1] = 1 - (position[i * 3 + 1] - y0) / (y1 - y0)
  }
  return uv
}

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])
const doc = new Document()
const buffer = doc.createBuffer()
const scene = doc.createScene(product)
let triangles = 0
const unknown = []

for (const part of list) {
  const file = part.file ?? `${part.name}.stl`
  const welded = weld(toSite(readStl(await readFile(path.join(folder, file)))))
  const geometry = crease(welded)
  triangles += geometry.index.length / 3
  const rule = SURFACES[product][part.name.replace(/\[\d+\]$/, '')]
  if (!rule) unknown.push(`${part.name} (${part.material}, ${part.color})`)
  const surface = rule?.surface ?? rule ?? 'polymer'
  const primitive = doc.createPrimitive()
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(geometry.index).setBuffer(buffer))
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(geometry.position).setBuffer(buffer))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(geometry.normal).setBuffer(buffer))
  if (surface === 'sensor')
    primitive.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(frontUv(geometry.position)).setBuffer(buffer))
  // Extras go on the mesh: three.js copies them to the object it loads.
  const mesh = doc.createMesh(part.name).addPrimitive(primitive)
  scene.addChild(doc.createNode(part.name).setMesh(mesh).setExtras({ surface, color: rule?.color ?? part.color ?? '#222222' }))
}

await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10 }))
const out = `public/models/${product}.glb`
await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(out, doc)
console.log(`${out}: ${list.length} parts, ${triangles} triangles, ${((await stat(out)).size / 1024).toFixed(0)} KB`)
if (unknown.length) console.log('No surface rule, used polymer:\n  ' + unknown.join('\n  '))
