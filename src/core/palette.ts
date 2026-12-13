import * as THREE from 'three'
import { BRAND } from '../brand.config'

/**
 * One module holds every colour in the world.
 *
 * Neutrals come from the brand config, all nudged slightly toward the shadow
 * tint so the whole frame harmonises. Accents are reserved exclusively for
 * interactive and focal objects. Nothing decorative may touch them.
 */

const SHADOW = new THREE.Color(BRAND.light.shadowTint)
const KEY = new THREE.Color(BRAND.light.key)

function tinted(hex: string, amount = 0.05): string {
  return '#' + new THREE.Color(hex).lerp(SHADOW, amount).getHexString()
}

function mixHex(a: string, b: string, t: number): string {
  return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()
}

const [paperRaw, parchmentRaw, inkRaw, slateRaw, umberRaw] = BRAND.colors.neutrals

export const palette = {
  // Brand accents. Interactive and focal objects only.
  accent: BRAND.colors.accents[0],
  accentBright: mixHex(BRAND.colors.accents[0], '#B0524F', 0.45),

  // Neutrals, harmonised toward the shadow tint.
  paper: tinted(paperRaw, 0.04),
  parchment: tinted(parchmentRaw, 0.05),
  ink: tinted(inkRaw, 0.1),
  slate: tinted(slateRaw, 0.08),
  umber: tinted(umberRaw, 0.06),
  metal: tinted(BRAND.colors.metal, 0.06),

  // Light direction.
  keyLight: BRAND.light.key,
  shadowTint: BRAND.light.shadowTint,
  fillLight: BRAND.light.fill,

  // Derived architectural tones. Two light tones only: plaster and plasterWarm.
  plaster: tinted(parchmentRaw, 0.06),
  plasterWarm: tinted(paperRaw, 0.03),
  timber: mixHex(umberRaw, inkRaw, 0.55),
  timberDark: mixHex(umberRaw, inkRaw, 0.75),
  stone: mixHex(umberRaw, parchmentRaw, 0.45),
  stoneDark: mixHex(umberRaw, slateRaw, 0.5),
  roof: mixHex(slateRaw, inkRaw, 0.35),
  steel: mixHex(inkRaw, slateRaw, 0.4),

  // Warm light sources: window glow, lamps. Painted, never real lights.
  lampGlow: mixHex(BRAND.light.key, paperRaw, 0.25),
  windowLit: mixHex(BRAND.light.key, paperRaw, 0.4),
  windowDark: mixHex(slateRaw, BRAND.light.shadowTint, 0.4),

  // Vegetation. Dry late autumn.
  canopyA: mixHex('#5C6247', umberRaw, 0.35),
  canopyB: mixHex('#8A6E42', BRAND.light.key, 0.18),
  tuft: mixHex('#6B6B4E', umberRaw, 0.4),
  moss: mixHex('#55604A', slateRaw, 0.3),

  // Sky, fog, water.
  skyZenith: mixHex(BRAND.light.shadowTint, '#7C93A9', 0.55),
  skyHorizon: mixHex(BRAND.light.key, paperRaw, 0.35),
  fog: mixHex(mixHex(parchmentRaw, '#7C93A9', 0.5), BRAND.light.key, 0.18),
  water: mixHex(slateRaw, BRAND.light.shadowTint, 0.55),
  waterFar: mixHex('#7C93A9', BRAND.light.key, 0.3),

  // Ground.
  paving: mixHex(umberRaw, parchmentRaw, 0.55),
  pavingWet: mixHex(slateRaw, BRAND.light.shadowTint, 0.35),
  soil: mixHex(umberRaw, inkRaw, 0.35),
} as const

/** Paving tint variants, scattered per tile. */
export const pavingTints = [
  palette.paving,
  mixHex(palette.paving, palette.stone, 0.5),
  mixHex(palette.paving, palette.umber, 0.35),
  mixHex(palette.paving, palette.parchment, 0.3),
]

/** Ink line colour: darkest neutral pushed toward near black. */
export const inkLine = '#' + new THREE.Color(inkRaw).multiplyScalar(0.45).getHexString()

export const shadowTintColor = SHADOW.clone()
export const keyLightColor = KEY.clone()

export const FOG_NEAR = 40
export const FOG_FAR = 100
