import * as THREE from 'three'
import { BRAND } from '../brand.config'
import { palette } from './palette'

/**
 * Canvas2D texture factory. Every sign, fascia, poster, token card and light
 * glow in the world is drawn here at runtime. Flat shapes and type only.
 * Authored at 2x on-screen density, anisotropy 8, so type stays crisp at
 * grazing angles.
 */

const cache = new Map<string, THREE.CanvasTexture>()

function canvasTexture(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const cached = cache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  cache.set(key, tex)
  return tex
}

export function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, family: string, startSize: number, weight = ''): number {
  let size = startSize
  while (size > 8) {
    ctx.font = `${weight ? weight + ' ' : ''}${size}px "${family}"`
    if (ctx.measureText(text).width <= maxWidth) break
    size -= 2
  }
  return size
}

export interface SignOptions {
  w?: number
  h?: number
  bg?: string
  fg?: string
  border?: string
  sub?: string
  serif?: boolean
  accentRule?: boolean
}

/** A framed sign panel with a centred line of type. */
export function makeSign(text: string, opts: SignOptions = {}): THREE.CanvasTexture {
  const {
    w = 512,
    h = 256,
    bg = palette.parchment,
    fg = palette.ink,
    border = palette.timberDark,
    sub,
    serif = true,
    accentRule = false,
  } = opts
  const key = `sign|${text}|${sub ?? ''}|${bg}|${fg}|${border}|${w}x${h}|${serif}|${accentRule}`
  return canvasTexture(key, w, h, (ctx) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = border
    ctx.lineWidth = h * 0.03
    ctx.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const family = serif ? BRAND.fonts.display : BRAND.fonts.body
    const size = fitText(ctx, text, w * 0.78, family, h * (sub ? 0.3 : 0.36))
    ctx.font = `${size}px "${family}"`
    ctx.fillText(text, w / 2, sub ? h * 0.4 : h / 2)
    if (accentRule) {
      ctx.fillStyle = palette.accent
      ctx.fillRect(w / 2 - w * 0.12, sub ? h * 0.6 : h * 0.72, w * 0.24, h * 0.02)
    }
    if (sub) {
      ctx.fillStyle = fg
      const subSize = fitText(ctx, sub, w * 0.8, BRAND.fonts.body, h * 0.12)
      ctx.font = `${subSize}px "${BRAND.fonts.body}"`
      ctx.fillText(sub, w / 2, h * 0.74)
    }
  })
}

/** Round hanging bracket sign for a workshop bay. */
export function makeBraketSign(text: string): THREE.CanvasTexture {
  const key = `bracket|${text}`
  const s = 256
  return canvasTexture(key, s, s, (ctx) => {
    ctx.clearRect(0, 0, s, s)
    ctx.fillStyle = palette.parchment
    ctx.beginPath()
    ctx.arc(s / 2, s / 2, s * 0.47, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = palette.timberDark
    ctx.lineWidth = s * 0.035
    ctx.beginPath()
    ctx.arc(s / 2, s / 2, s * 0.42, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = palette.ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const words = text.split(' ')
    if (words.length > 1) {
      const size = Math.min(
        fitText(ctx, words[0], s * 0.62, BRAND.fonts.display, s * 0.2),
        fitText(ctx, words.slice(1).join(' '), s * 0.62, BRAND.fonts.display, s * 0.2),
      )
      ctx.font = `${size}px "${BRAND.fonts.display}"`
      ctx.fillText(words[0], s / 2, s * 0.42)
      ctx.fillText(words.slice(1).join(' '), s / 2, s * 0.6)
    } else {
      const size = fitText(ctx, text, s * 0.64, BRAND.fonts.display, s * 0.22)
      ctx.font = `${size}px "${BRAND.fonts.display}"`
      ctx.fillText(text, s / 2, s / 2)
    }
  })
}

/** Soft radial glow sprite for painted light. */
export function radialGlow(color: string, inner = 0.9): THREE.CanvasTexture {
  const key = `glow|${color}|${inner}`
  const s = 128
  return canvasTexture(key, s, s, (ctx) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    const c = new THREE.Color(color)
    const rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`
    g.addColorStop(0, `rgba(${rgb},${inner})`)
    g.addColorStop(0.4, `rgba(${rgb},${inner * 0.35})`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, s, s)
  })
}

/** The final building's facade monogram. */
export function monogram(): THREE.CanvasTexture {
  const s = 512
  return canvasTexture('monogram', s, s, (ctx) => {
    ctx.clearRect(0, 0, s, s)
    ctx.strokeStyle = palette.metal
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.arc(s / 2, s / 2, s * 0.44, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(s / 2, s / 2, s * 0.38, 0, Math.PI * 2)
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.fillStyle = palette.parchment
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `${s * 0.5}px "${BRAND.fonts.display}"`
    ctx.fillText(BRAND.wordmark[0], s / 2, s * 0.52)
  })
}

/** Wide fascia board with a line of type. Serif switches to the display face. */
export function makeFascia(text: string, fg = palette.parchment, bg = palette.timberDark, serif = false): THREE.CanvasTexture {
  const key = `fascia|${text}|${fg}|${bg}|${serif}`
  const w = 1024
  const h = 128
  return canvasTexture(key, w, h, (ctx) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (serif) {
      const size = fitText(ctx, text, w * 0.84, BRAND.fonts.display, h * 0.52)
      ctx.font = `${size}px "${BRAND.fonts.display}"`
      ctx.fillText(text, w / 2, h * 0.54)
    } else {
      const shown = text.toUpperCase()
      const size = fitText(ctx, shown, w * 0.82, BRAND.fonts.body, h * 0.42, '600')
      ctx.font = `600 ${size}px "${BRAND.fonts.body}"`
      ctx.fillText(shown, w / 2, h * 0.54)
    }
  })
}

/** Cloth banner spanning the street. */
export function makeBanner(text: string): THREE.CanvasTexture {
  const key = `banner|${text}`
  const w = 1024
  const h = 256
  return canvasTexture(key, w, h, (ctx) => {
    ctx.fillStyle = palette.parchment
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = palette.ink
    ctx.fillRect(0, h * 0.06, w, 3)
    ctx.fillRect(0, h * 0.94 - 3, w, 3)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const size = fitText(ctx, text, w * 0.86, BRAND.fonts.display, h * 0.42)
    ctx.font = `italic ${size}px "${BRAND.fonts.display}"`
    ctx.fillText(text, w / 2, h * 0.52)
  })
}

/** Vertical gradient used for faked water reflections beneath lights. */
export function reflectionStreak(color: string): THREE.CanvasTexture {
  const key = `streak|${color}`
  const w = 32
  const h = 128
  return canvasTexture(key, w, h, (ctx) => {
    const c = new THREE.Color(color)
    const rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, `rgba(${rgb},0.55)`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })
}

/** Distant parallax ridgeline silhouette. */
export function ridgeline(seed: number, color: string): THREE.CanvasTexture {
  const key = `ridge|${seed}|${color}`
  const w = 1024
  const h = 256
  return canvasTexture(key, w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, h)
    let y = h * 0.55
    for (let x = 0; x <= w; x += 16) {
      const t = x / w
      y =
        h * 0.62 -
        h * 0.28 * Math.abs(Math.sin(t * Math.PI * (1.7 + seed * 0.6) + seed * 2.1)) -
        h * 0.1 * Math.sin(t * Math.PI * 7 + seed * 5)
      ctx.lineTo(x, y)
    }
    ctx.lineTo(w, h)
    ctx.closePath()
    ctx.fill()
  })
}

/** Sky dome gradient: warm at the west horizon, cool violet at the zenith. */
export function skyGradient(): THREE.CanvasTexture {
  const w = 64
  const h = 512
  return canvasTexture('sky', w, h, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, palette.skyZenith)
    g.addColorStop(0.62, '#' + new THREE.Color(palette.skyZenith).lerp(new THREE.Color(palette.skyHorizon), 0.5).getHexString())
    g.addColorStop(0.86, palette.skyHorizon)
    g.addColorStop(1, palette.skyHorizon)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })
}

/** Warm pool of painted light for the ground beneath lamps. */
export function groundPool(color: string): THREE.CanvasTexture {
  return radialGlow(color, 0.4)
}
