import * as THREE from 'three'
import { useMemo } from 'react'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { makeSign, radialGlow } from '../../core/textures'
import { mergeParts, type Part } from '../merge'
import { blobFlat, unitBox, unitCylinder } from '../shared'
import { GlowSprite } from './Glow'

/** Street lamp: steel post, emissive core, billboard glow, painted ground pool. */
export function LampPost({ position }: { position: [number, number, number] }) {
  const poolMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: radialGlow(palette.lampGlow, 0.32),
        transparent: true,
        depthWrite: false,
      }),
    [],
  )
  return (
    <group position={position}>
      <mesh material={cel({ color: palette.steel })} position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 3.2, 8]} />
      </mesh>
      <mesh material={cel({ color: palette.steel })} position={[0, 3.22, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.6, 6]} />
      </mesh>
      <mesh material={cel({ color: palette.steel })} position={[0, 3.32, 0.55]}>
        <boxGeometry args={[0.26, 0.22, 0.26]} />
      </mesh>
      <mesh
        material={cel({ color: palette.lampGlow, emissive: palette.lampGlow, emissiveIntensity: 1.5 })}
        position={[0, 3.24, 0.55]}
      >
        <sphereGeometry args={[0.09, 10, 8]} />
      </mesh>
      <GlowSprite position={[0, 3.24, 0.55]} color={palette.lampGlow} size={1.7} opacity={0.55} />
      {/* Warm tint painted onto the ground beneath. */}
      <mesh material={poolMat} position={[0, 0.03, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 4.4]} />
      </mesh>
    </group>
  )
}

export function Bench({ position, rotY = 0 }: { position: [number, number, number]; rotY?: number }) {
  const merged = useMemo(() => {
    const parts: Part[] = [
      { g: unitBox, p: [0, 0.46, 0], s: [1.8, 0.07, 0.45] },
      { g: unitBox, p: [0, 0.78, -0.2], r: [-0.18, 0, 0], s: [1.8, 0.5, 0.06] },
    ]
    const legs: Part[] = []
    for (const sx of [-1, 1]) {
      legs.push({ g: unitBox, p: [sx * 0.75, 0.22, 0], s: [0.08, 0.45, 0.4] })
    }
    return { seat: mergeParts(parts), legs: mergeParts(legs) }
  }, [])
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {merged.seat && <mesh geometry={merged.seat} material={cel({ color: palette.timber })} castShadow receiveShadow />}
      {merged.legs && <mesh geometry={merged.legs} material={cel({ color: palette.steel })} castShadow />}
    </group>
  )
}

/** Planters in three sizes, each with flat-shaded shrub blobs. */
export function Planter({
  position,
  size = 'm',
  rotY = 0,
}: {
  position: [number, number, number]
  size?: 's' | 'm' | 'l'
  rotY?: number
}) {
  const dims = size === 's' ? [0.5, 0.34, 0.5] : size === 'm' ? [0.9, 0.42, 0.9] : [1.9, 0.5, 0.75]
  const blobCount = size === 's' ? 1 : size === 'm' ? 3 : 5
  const blobs = useMemo(() => {
    const parts: Part[] = []
    for (let i = 0; i < blobCount; i++) {
      const t = blobCount === 1 ? 0.5 : i / (blobCount - 1)
      parts.push({
        g: blobFlat,
        p: [(t - 0.5) * dims[0] * 0.8, dims[1] + 0.1 + (i % 2) * 0.08, ((i % 2) - 0.5) * dims[2] * 0.3],
        s: [0.28 + (i % 3) * 0.05, 0.24 + ((i + 1) % 2) * 0.08, 0.26],
      })
    }
    return mergeParts(parts)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size])
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh material={cel({ color: palette.stoneDark })} position={[0, dims[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[dims[0], dims[1], dims[2]]} />
      </mesh>
      <mesh material={cel({ color: palette.soil })} position={[0, dims[1] - 0.02, 0]}>
        <boxGeometry args={[dims[0] - 0.1, 0.05, dims[2] - 0.1]} />
      </mesh>
      {blobs && <mesh geometry={blobs} material={cel({ color: palette.canopyA, flat: true })} castShadow />}
    </group>
  )
}

export function CrateStack({ position, rotY = 0, tall = false }: { position: [number, number, number]; rotY?: number; tall?: boolean }) {
  const merged = useMemo(() => {
    const parts: Part[] = [
      { g: unitBox, p: [0, 0.26, 0], s: [0.55, 0.52, 0.55] },
      { g: unitBox, p: [0.62, 0.21, 0.1], r: [0, 0.35, 0], s: [0.42, 0.42, 0.42] },
    ]
    if (tall) {
      parts.push({ g: unitBox, p: [0.06, 0.74, -0.04], r: [0, -0.25, 0], s: [0.46, 0.44, 0.46] })
    }
    // A vessel beside the crates.
    parts.push({ g: unitCylinder, p: [-0.55, 0.3, 0.16], s: [0.2, 0.6, 0.2] })
    return mergeParts(parts)
  }, [tall])
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {merged && <mesh geometry={merged} material={cel({ color: palette.umber })} castShadow receiveShadow />}
    </group>
  )
}

export function Bollard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh material={cel({ color: palette.steel })} position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.095, 0.68, 8]} />
      </mesh>
      <mesh material={cel({ color: palette.metal })} position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.08, 8, 6]} />
      </mesh>
    </group>
  )
}

/** Standing A-board with procedural type. */
export function StandingSign({
  position,
  rotY = 0,
  text,
  sub,
}: {
  position: [number, number, number]
  rotY?: number
  text: string
  sub?: string
}) {
  const tex = makeSign(text, { sub, accentRule: true, w: 512, h: 384 })
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh material={cel({ color: palette.timberDark })} position={[0, 0.55, -0.12]} rotation={[0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.95, 1.15, 0.05]} />
      </mesh>
      <mesh material={cel({ color: palette.timberDark })} position={[0, 0.55, 0.12]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.95, 1.15, 0.05]} />
      </mesh>
      <mesh position={[0, 0.58, 0.155]} rotation={[-0.22, 0, 0]}>
        <planeGeometry args={[0.82, 0.62]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  )
}

/** The compositor's hand cart, parked near the busiest station. */
export function HandCart({ position, rotY = 0 }: { position: [number, number, number]; rotY?: number }) {
  const merged = useMemo(() => {
    const timber: Part[] = [
      { g: unitBox, p: [0, 0.62, 0], s: [1.9, 0.09, 1.0] },
      { g: unitBox, p: [-0.92, 0.85, 0], s: [0.07, 0.4, 1.0] },
      { g: unitBox, p: [0.92, 0.85, 0], s: [0.07, 0.4, 1.0] },
      { g: unitBox, p: [0, 0.85, -0.48], s: [1.9, 0.4, 0.06] },
      { g: unitBox, p: [0, 0.85, 0.48], s: [1.9, 0.4, 0.06] },
      { g: unitBox, p: [1.3, 0.56, -0.3], r: [0, 0, -0.35], s: [0.75, 0.06, 0.06] },
      { g: unitBox, p: [1.3, 0.56, 0.3], r: [0, 0, -0.35], s: [0.75, 0.06, 0.06] },
      // Paper stacks inside.
      { g: unitBox, p: [-0.3, 0.78, 0.02], s: [0.8, 0.22, 0.6] },
      { g: unitBox, p: [0.35, 0.72, -0.1], r: [0, 0.2, 0], s: [0.5, 0.12, 0.4] },
    ]
    const steel: Part[] = [
      { g: unitCylinder, p: [-0.45, 0.34, 0], r: [Math.PI / 2, 0, 0], s: [0.34, 1.1, 0.34] },
      { g: unitCylinder, p: [0.55, 0.34, 0], r: [Math.PI / 2, 0, 0], s: [0.34, 1.1, 0.34] },
      { g: unitCylinder, p: [0, 0.34, 0], r: [0, 0, Math.PI / 2], s: [0.05, 1.3, 0.05] },
    ]
    return { timber: mergeParts(timber), steel: mergeParts(steel) }
  }, [])
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {merged.timber && <mesh geometry={merged.timber} material={cel({ color: palette.timber })} castShadow receiveShadow />}
      {merged.steel && <mesh geometry={merged.steel} material={cel({ color: palette.steel })} castShadow />}
    </group>
  )
}
