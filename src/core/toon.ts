import * as THREE from 'three'
import { palette } from './palette'

/**
 * Cel material factory. Every lit surface in the world goes through here.
 *
 * MeshToonMaterial with a hand-built gradient map quantises light into flat
 * painted bands. The toon lighting chunk is patched so darker bands are
 * tinted toward the shadow colour instead of merely darkened. Coloured
 * shadow is the single difference between an anime background and low-poly
 * 3D.
 *
 * Materials are cached by parameter signature and all share one compiled
 * shader program (colour, emissive and tint are uniforms).
 */

const materialCache = new Map<string, THREE.MeshToonMaterial>()
const gradientCache = new Map<string, THREE.DataTexture>()

const BAND_STOPS: Record<number, number[]> = {
  2: [110, 255],
  3: [92, 178, 255],
  4: [70, 140, 200, 255],
}

function gradientMap(bands: number): THREE.DataTexture {
  const key = String(bands)
  const cached = gradientCache.get(key)
  if (cached) return cached
  const stops = BAND_STOPS[bands] ?? BAND_STOPS[3]
  const data = new Uint8Array(stops)
  const tex = new THREE.DataTexture(data, stops.length, 1, THREE.RedFormat, THREE.UnsignedByteType)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.unpackAlignment = 1
  tex.needsUpdate = true
  gradientCache.set(key, tex)
  return tex
}

/**
 * Replaces the stock gradient irradiance so shadow bands are pulled toward
 * uShadowTint rather than plain grey. Uniform is shared across the world.
 */
const TINTED_GRADIENT_CHUNK = /* glsl */ `
uniform vec3 uShadowTint;
#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		float celBand = texture2D( gradientMap, coord ).r;
	#else
		float celBand = mix( 0.7, 1.0, step( 0.7, coord.x ) );
	#endif
	return celBand * mix( uShadowTint, vec3( 1.0 ), celBand );
}
`

const shadowTintUniform = { value: new THREE.Color(palette.shadowTint) }

export interface CelOptions {
  color: string
  bands?: number
  emissive?: string
  emissiveIntensity?: number
  transparent?: boolean
  opacity?: number
  side?: THREE.Side
  flat?: boolean
}

export function cel(opts: CelOptions): THREE.MeshToonMaterial {
  const {
    color,
    bands = 3,
    emissive,
    emissiveIntensity = 1,
    transparent = false,
    opacity = 1,
    side = THREE.FrontSide,
    flat = false,
  } = opts
  const key = [color, bands, emissive ?? '', emissiveIntensity, transparent ? 1 : 0, opacity, side, flat ? 1 : 0].join('|')
  const cached = materialCache.get(key)
  if (cached) return cached

  const mat = new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: gradientMap(bands),
    transparent,
    opacity,
    side,
  })
  if (emissive) {
    mat.emissive = new THREE.Color(emissive)
    mat.emissiveIntensity = emissiveIntensity
  }
  if (flat) {
    // Flat-shaded canopy blobs. Handled via FLAT_SHADED define in three.
    ;(mat as THREE.MeshToonMaterial & { flatShading: boolean }).flatShading = true
  }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uShadowTint = shadowTintUniform
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <gradientmap_pars_fragment>',
      TINTED_GRADIENT_CHUNK,
    )
  }
  // One program for every cel material: colour and emissive are uniforms.
  mat.customProgramCacheKey = () => `cel|${flat ? 'flat' : 'smooth'}|${transparent ? 't' : 'o'}`
  materialCache.set(key, mat)
  return mat
}

export function celMaterialCount(): number {
  return materialCache.size
}
