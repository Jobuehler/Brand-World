import { useMemo } from 'react'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { mergeParts, type Part } from '../merge'
import { blobFlat, blobFlatCoarse, unitBox, unitCylinder6 } from '../shared'
import { InstancedTinted, type InstanceItem } from './Instanced'

/** Deterministic pseudo-random, so the world is identical on every visit. */
export function rand(seed: number): () => number {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Sculpted tree: 5 to 9 flat-shaded canopy blobs on a visible trunk. */
export function Tree({
  position,
  species = 'a',
  scale = 1,
  seed = 1,
}: {
  position: [number, number, number]
  species?: 'a' | 'b'
  scale?: number
  seed?: number
}) {
  const { canopy, trunk } = useMemo(() => {
    const r = rand(seed * 991 + 7)
    const blobCount = species === 'a' ? 5 + Math.floor(r() * 2) : 7 + Math.floor(r() * 3)
    const tall = species === 'a'
    const canopyParts: Part[] = []
    const baseY = tall ? 2.6 : 2.0
    for (let i = 0; i < blobCount; i++) {
      const a = (i / blobCount) * Math.PI * 2 + r() * 1.2
      const spread = tall ? 0.55 + r() * 0.4 : 1.1 + r() * 0.7
      const y = baseY + (tall ? i * 0.55 : r() * 1.2)
      const s = tall ? 0.85 + r() * 0.35 : 1.05 + r() * 0.5
      canopyParts.push({
        g: blobFlat,
        p: [Math.cos(a) * spread * (tall ? 1 - i / blobCount : 1), y, Math.sin(a) * spread * (tall ? 1 - i / blobCount : 1)],
        s: [s, s * (0.7 + r() * 0.25), s],
      })
    }
    // Crown blob on top.
    canopyParts.push({ g: blobFlat, p: [0, baseY + (tall ? blobCount * 0.55 : 1.5), 0], s: [tall ? 0.8 : 1.2, 0.8, tall ? 0.8 : 1.2] })
    const trunkParts: Part[] = [
      { g: unitCylinder6, p: [0, 1.3, 0], s: [0.16, 2.6, 0.16] },
      { g: unitCylinder6, p: [0.3, 2.3, 0.1], r: [0, 0, -0.5], s: [0.08, 1.1, 0.08] },
      { g: unitCylinder6, p: [-0.26, 2.5, -0.12], r: [0.3, 0, 0.45], s: [0.07, 1.0, 0.07] },
    ]
    return { canopy: mergeParts(canopyParts), trunk: mergeParts(trunkParts) }
  }, [species, seed])

  const tone = species === 'a' ? palette.canopyA : palette.canopyB

  return (
    <group position={position} scale={scale}>
      {trunk && <mesh geometry={trunk} material={cel({ color: palette.timber })} castShadow />}
      {canopy && <mesh geometry={canopy} material={cel({ color: tone, flat: true })} castShadow />}
    </group>
  )
}

/** Mid-level hedge: chained modules with deliberate gaps. */
export function HedgeRun({
  from,
  to,
  seed = 3,
}: {
  from: [number, number, number]
  to: [number, number, number]
  seed?: number
}) {
  const items = useMemo(() => {
    const r = rand(seed * 577 + 31)
    const list: InstanceItem[] = []
    const dx = to[0] - from[0]
    const dz = to[2] - from[2]
    const len = Math.hypot(dx, dz)
    const count = Math.floor(len / 1.35)
    for (let i = 0; i < count; i++) {
      if (r() < 0.16) continue // deliberate gap
      const t = i / Math.max(1, count - 1)
      list.push({
        p: [from[0] + dx * t, from[1] + 0.42 + r() * 0.1, from[2] + dz * t],
        r: [0, r() * Math.PI, 0],
        s: [0.85 + r() * 0.3, 0.55 + r() * 0.2, 0.7 + r() * 0.2],
        color: r() < 0.5 ? palette.canopyA : palette.moss,
      })
    }
    return list
  }, [from, to, seed])
  return <InstancedTinted geometry={blobFlat} items={items} castShadow />
}

export interface EdgeSegment {
  a: [number, number, number]
  b: [number, number, number]
  density?: number
}

/**
 * Instanced ground tufts, ferns and moss along wall bases, stair edges and
 * planter rims. A wall must never meet the ground on a clean line.
 */
export function Tufts({ edges, seed = 11 }: { edges: EdgeSegment[]; seed?: number }) {
  const items = useMemo(() => {
    const r = rand(seed * 131 + 5)
    const list: InstanceItem[] = []
    const tones = [palette.tuft, palette.moss, palette.canopyA, palette.umber]
    for (const edge of edges) {
      const dx = edge.b[0] - edge.a[0]
      const dy = edge.b[1] - edge.a[1]
      const dz = edge.b[2] - edge.a[2]
      const len = Math.hypot(dx, dz)
      const count = Math.max(2, Math.floor(len * (edge.density ?? 1.6)))
      for (let i = 0; i < count; i++) {
        const t = r()
        list.push({
          p: [edge.a[0] + dx * t + (r() - 0.5) * 0.5, edge.a[1] + dy * t + 0.045, edge.a[2] + dz * t + (r() - 0.5) * 0.5],
          r: [0, r() * Math.PI * 2, 0],
          s: [0.1 + r() * 0.16, 0.07 + r() * 0.17, 0.1 + r() * 0.14],
          color: tones[Math.floor(r() * tones.length)],
        })
      }
    }
    return list
  }, [edges, seed])
  return <InstancedTinted geometry={blobFlatCoarse} items={items} />
}

/** Climbing growth up a chosen building corner. */
export function Climber({ position, height = 4.5, seed = 17 }: { position: [number, number, number]; height?: number; seed?: number }) {
  const merged = useMemo(() => {
    const r = rand(seed * 313 + 3)
    const parts: Part[] = []
    let y = 0.3
    let x = 0
    let z = 0
    while (y < height) {
      parts.push({
        g: blobFlatCoarse,
        p: [x, y, z],
        r: [r() * 2, r() * 2, r() * 2],
        s: [0.2 + r() * 0.22, 0.16 + r() * 0.18, 0.2 + r() * 0.2],
      })
      y += 0.28 + r() * 0.3
      x += (r() - 0.5) * 0.3
      z += (r() - 0.5) * 0.12
    }
    parts.push({ g: unitBox, p: [0, height * 0.4, 0], s: [0.05, height * 0.8, 0.05] })
    return mergeParts(parts)
  }, [height, seed])
  return <group position={position}>{merged && <mesh geometry={merged} material={cel({ color: palette.moss, flat: true })} />}</group>
}
