import * as THREE from 'three'
import { useMemo } from 'react'
import { palette, pavingTints } from '../../core/palette'
import { cel } from '../../core/toon'
import { mergeParts, type Part } from '../merge'
import { unitBox } from '../shared'
import { InstancedTinted, type InstanceItem } from './Instanced'
import { rand } from './Vegetation'

/** Paving tiles scattered over a rectangular area, 3 to 4 tone variants. */
export function PavingField({
  origin,
  w,
  d,
  y,
  step = 2.1,
  seed = 21,
  coverage = 0.82,
}: {
  origin: [number, number]
  w: number
  d: number
  y: number
  step?: number
  seed?: number
  coverage?: number
}) {
  const items = useMemo(() => {
    const r = rand(seed * 787 + 13)
    const list: InstanceItem[] = []
    for (let x = 0; x < w; x += step) {
      for (let z = 0; z < d; z += step) {
        if (r() > coverage) continue
        const cracked = r() < 0.06
        list.push({
          p: [origin[0] + x + (r() - 0.5) * 0.2, y + 0.028, origin[1] + z + (r() - 0.5) * 0.2],
          r: [0, (r() - 0.5) * 0.06, 0],
          s: [step * (cracked ? 0.55 : 0.86), 0.055, step * (cracked ? 0.6 : 0.86)],
          color: cracked ? palette.stoneDark : pavingTints[Math.floor(r() * pavingTints.length)],
        })
      }
    }
    return list
  }, [origin, w, d, y, step, seed, coverage])
  return <InstancedTinted geometry={unitBox} items={items} />
}

/**
 * Inlaid metal guide-lines in the signature material, running from the
 * arrival level toward each station.
 */
export function GuideLine({ points, y }: { points: [number, number][]; y: number }) {
  const merged = useMemo(() => {
    const parts: Part[] = []
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, z1] = points[i]
      const [x2, z2] = points[i + 1]
      const len = Math.hypot(x2 - x1, z2 - z1) + 0.14
      parts.push({
        g: unitBox,
        p: [(x1 + x2) / 2, y + 0.045, (z1 + z2) / 2],
        r: [0, -Math.atan2(z2 - z1, x2 - x1), 0],
        s: [len, 0.035, 0.14],
      })
    }
    return mergeParts(parts)
  }, [points, y])
  return <>{merged && <mesh geometry={merged} material={cel({ color: palette.metal, bands: 2 })} />}</>
}

/** Shallow puddles still holding the light, an hour after rain. */
export function Puddles({ spots }: { spots: { p: [number, number, number]; s: number }[] }) {
  const puddleMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.pavingWet).lerp(new THREE.Color(palette.skyHorizon), 0.35),
        transparent: true,
        opacity: 0.85,
      }),
    [],
  )
  const glintMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.keyLight).multiplyScalar(1.15), transparent: true, opacity: 0.8 }),
    [],
  )
  return (
    <group>
      {spots.map((spot, i) => (
        <group key={i} position={spot.p}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} material={puddleMat}>
            <circleGeometry args={[spot.s, 14]} />
          </mesh>
          {/* A single soft highlight streaking toward the low sun. */}
          <mesh rotation={[-Math.PI / 2, 0, 0.3]} position={[-spot.s * 0.25, 0.065, 0]} material={glintMat}>
            <planeGeometry args={[spot.s * 0.9, spot.s * 0.16]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Drain and access covers inlaid in the ground. */
export function DrainCovers({ spots }: { spots: [number, number, number][] }) {
  const items = useMemo<InstanceItem[]>(
    () =>
      spots.map((p, i) => ({
        p: [p[0], p[1] + 0.035, p[2]],
        r: [0, (i * 1.3) % Math.PI, 0],
        s: [0.9, 0.045, 0.9],
        color: palette.steel,
      })),
    [spots],
  )
  return <InstancedTinted geometry={unitBox} items={items} />
}

/** Faded ink markings near the busiest station. */
export function FadedMarkings({ position, rotY = 0 }: { position: [number, number, number]; rotY?: number }) {
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: palette.umber, transparent: true, opacity: 0.34 }),
    [],
  )
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[i * 1.4 - 1.4, 0.07, (i % 2) * 0.5]} material={mat}>
          <planeGeometry args={[1.05, 0.16]} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 1.1]} material={mat}>
        <circleGeometry args={[0.55, 12]} />
      </mesh>
    </group>
  )
}

/** Drifted paper fibre in corners: soft pale mounds where the wind leaves it. */
export function CornerDrifts({ spots, seed = 41 }: { spots: [number, number, number][]; seed?: number }) {
  const items = useMemo(() => {
    const r = rand(seed)
    const list: InstanceItem[] = []
    for (const p of spots) {
      const count = 2 + Math.floor(r() * 3)
      for (let i = 0; i < count; i++) {
        list.push({
          p: [p[0] + (r() - 0.5) * 0.7, p[1] + 0.04, p[2] + (r() - 0.5) * 0.7],
          r: [0, r() * Math.PI, 0],
          s: [0.3 + r() * 0.3, 0.06 + r() * 0.05, 0.25 + r() * 0.25],
          color: palette.paper,
        })
      }
    }
    return list
  }, [spots, seed])
  return <InstancedTinted geometry={unitBox} items={items} />
}
