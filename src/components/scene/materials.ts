import {
  CanvasTexture, Color, MeshPhysicalMaterial, MeshStandardMaterial, SRGBColorSpace, type Material,
} from 'three'

/** Surface families. Colour comes from the model; how it takes light comes from here. */
export type Surface =
  | 'polymer' | 'leather' | 'rubber' | 'steel' | 'copper' | 'glass' | 'amber' | 'sensor'
  | 'anodised' | 'satin' | 'board' | 'flex' | 'ink' | 'cell' | 'gold' | 'screen'

const NOISE = /* glsl */ `
  float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*f*(f*(f*6.0-15.0)+10.0);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`

/** Moulded grain in object space: no UVs or image files needed. */
function addGrain(material: MeshStandardMaterial, scale: number, strength: number) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGrain;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrain = (modelMatrix * vec4(position, 0.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vGrain;\n${NOISE}`)
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        vec3 g = mat3(0.36,0.48,-0.8,-0.8,0.6,0.0,0.48,0.64,0.6) * vGrain * ${scale.toFixed(1)};
        float fade = 1.0 - smoothstep(0.35, 1.1, length(fwidth(g)));
        float e = 0.35, n0 = n3(g);
        vec3 grad = vec3(n3(g + vec3(e,0,0)) - n0, n3(g + vec3(0,e,0)) - n0, n3(g + vec3(0,0,e)) - n0) / e;
        normal = normalize(normal - (viewMatrix * vec4(grad, 0.0)).xyz * ${strength.toFixed(3)} * fade);`,
      )
  }
  material.customProgramCacheKey = () => `grain-${scale}-${strength}`
}

let sensorMap: CanvasTexture | null = null
/** Diffraction colours across the sensor face, as in the reference photograph. */
function getSensorMap() {
  if (sensorMap) return sensorMap
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 170
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 256, 120)
  ;['#25306e', '#1f7fb0', '#3aa56b', '#d7b43c', '#c8502c', '#7a2350'].forEach((c, i, all) =>
    gradient.addColorStop(i / (all.length - 1), c),
  )
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 170)
  sensorMap = new CanvasTexture(canvas)
  sensorMap.colorSpace = SRGBColorSpace
  return sensorMap
}

export function makeMaterial(surface: Surface, hex: string): Material {
  const color = new Color(hex)
  const standard = (roughness: number, metalness = 0, extra = {}) =>
    new MeshStandardMaterial({ color, roughness, metalness, ...extra })

  switch (surface) {
    case 'glass':
    case 'amber':
      return new MeshPhysicalMaterial({
        color: surface === 'amber' ? '#8a4a1c' : '#6f8fb8',
        roughness: 0.03, metalness: 0, transparent: true, opacity: 0.42, depthWrite: false,
        clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, envMapIntensity: 1.5,
        iridescence: 1, iridescenceIOR: 1.9,
        iridescenceThicknessRange: surface === 'amber' ? [260, 420] : [180, 320],
      })
    case 'sensor':
      return new MeshPhysicalMaterial({
        map: getSensorMap(), roughness: 0.16, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.03,
        iridescence: 0.8, iridescenceIOR: 1.6,
      })
    case 'screen':
      return new MeshPhysicalMaterial({ color: '#050607', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 })
    case 'steel': return standard(0.28, 1)
    case 'satin': return standard(0.4, 0.5, { envMapIntensity: 1.25 })
    case 'gold': return standard(0.3, 1)
    case 'copper': return standard(0.36, 0.9)
    case 'anodised': {
      const material = new MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 })
      addGrain(material, 260, 0.05)
      return material
    }
    case 'leather': {
      const material = standard(0.72)
      addGrain(material, 95, 0.42)
      return material
    }
    case 'rubber': return standard(0.78)
    case 'board': return standard(0.5, 0.1)
    case 'flex': return standard(0.42, 0.25)
    case 'cell': return standard(0.5, 0.15)
    case 'ink': return standard(0.6)
    default: {
      const material = standard(0.46, 0.05)
      addGrain(material, 210, 0.09)
      return material
    }
  }
}
