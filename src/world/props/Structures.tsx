import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { makeBanner, makeBraketSign, makeFascia, radialGlow } from '../../core/textures'
import { useWorld } from '../../core/store'
import { mergeParts, type Part } from '../merge'
import { blobFlat, gablePrism, unitBox, unitCylinder, unitPlane } from '../shared'
import { GlowSprite } from './Glow'

/**
 * Swiss workshop vernacular held to editorial discipline: timber frame and
 * lime plaster, deep eaves with visible rafters, stone thresholds, blackened
 * steel brackets and downpipes, glass only where light is actually needed.
 */

export interface WindowSpec {
  x: number
  y: number
  w?: number
  h?: number
  lit?: boolean
  box?: boolean
}

export interface BuildingProps {
  position: [number, number, number]
  rotY?: number
  w: number
  d: number
  h: number
  gable?: number
  door?: number | null
  windows?: WindowSpec[]
  fascia?: string
  sign?: string
  awning?: boolean
  balcony?: boolean
  chimney?: boolean
  vent?: boolean
  plasterTone?: string
}

interface Buckets {
  plaster: Part[]
  timber: Part[]
  stone: Part[]
  roof: Part[]
  steel: Part[]
  cloth: Part[]
  plants: Part[]
  glassLit: Part[]
  glassDark: Part[]
}

function buildParts(props: BuildingProps): Buckets {
  const { w, d, h, gable = d * 0.42, door = 0, windows = [], awning, balcony, chimney, vent } = props
  const b: Buckets = {
    plaster: [], timber: [], stone: [], roof: [], steel: [], cloth: [], plants: [], glassLit: [], glassDark: [],
  }
  const face = d / 2

  // Volume, plinth, gables.
  b.plaster.push({ g: unitBox, p: [0, h / 2, 0], s: [w, h, d] })
  b.plaster.push({ g: gablePrism(d, gable, w), p: [0, h, 0], r: [0, Math.PI / 2, 0] })
  b.stone.push({ g: unitBox, p: [0, 0.28, 0], s: [w + 0.18, 0.56, d + 0.18] })

  // Corner posts and eave beam: visible timber frame.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.timber.push({ g: unitBox, p: [sx * (w / 2 - 0.07), h / 2, sz * (face - 0.07)], s: [0.16, h, 0.16] })
    }
  }
  b.timber.push({ g: unitBox, p: [0, h - 0.14, face + 0.01], s: [w + 0.04, 0.22, 0.14] })
  b.timber.push({ g: unitBox, p: [0, h - 0.14, -face - 0.01], s: [w + 0.04, 0.22, 0.14] })

  // Deep eaves with visible rafters.
  const over = 0.95
  const run = face + over
  const pitch = Math.atan2(gable, run)
  const slopeLen = Math.hypot(run, gable) + 0.35
  for (const sz of [-1, 1]) {
    b.roof.push({
      g: unitBox,
      p: [0, h + gable / 2 + 0.1, sz * (run / 2)],
      r: [sz * pitch, 0, 0],
      s: [w + 1.7, 0.15, slopeLen],
    })
  }
  b.roof.push({ g: unitBox, p: [0, h + gable + 0.12, 0], s: [w + 1.7, 0.14, 0.5] })
  const rafterCount = Math.max(4, Math.floor(w / 0.85))
  for (let i = 0; i <= rafterCount; i++) {
    const x = -w / 2 + (i / rafterCount) * w
    for (const sz of [-1, 1]) {
      b.timber.push({ g: unitBox, p: [x, h + 0.12, sz * (face + over / 2 - 0.1)], r: [sz * pitch, 0, 0], s: [0.09, 0.13, over + 0.5] })
    }
  }

  // Door, threshold, mat.
  if (door !== null) {
    b.timber.push({ g: unitBox, p: [door, 1.12, face + 0.05], s: [1.2, 2.24, 0.1] })
    b.timber.push({ g: unitBox, p: [door - 0.7, 1.25, face + 0.06], s: [0.14, 2.5, 0.14] })
    b.timber.push({ g: unitBox, p: [door + 0.7, 1.25, face + 0.06], s: [0.14, 2.5, 0.14] })
    b.timber.push({ g: unitBox, p: [door, 2.56, face + 0.06], s: [1.54, 0.16, 0.16] })
    b.stone.push({ g: unitBox, p: [door, 0.05, face + 0.35], s: [1.7, 0.1, 0.8] })
    b.timber.push({ g: unitBox, p: [door, 0.11, face + 0.85], s: [1.1, 0.03, 0.5] })
    // Steel handle.
    b.steel.push({ g: unitBox, p: [door + 0.42, 1.1, face + 0.12], s: [0.05, 0.3, 0.05] })
  }

  // Windows: frames, sills, panes, window boxes.
  for (const win of windows) {
    const ww = win.w ?? 0.95
    const wh = win.h ?? 1.15
    const pane: Part = { g: unitPlane, p: [win.x, win.y, face + 0.045], s: [ww, wh, 1] }
    ;(win.lit ? b.glassLit : b.glassDark).push(pane)
    b.timber.push({ g: unitBox, p: [win.x, win.y + wh / 2, face + 0.05], s: [ww + 0.22, 0.1, 0.1] })
    b.timber.push({ g: unitBox, p: [win.x, win.y - wh / 2, face + 0.05], s: [ww + 0.22, 0.1, 0.1] })
    b.timber.push({ g: unitBox, p: [win.x - ww / 2, win.y, face + 0.05], s: [0.1, wh + 0.1, 0.1] })
    b.timber.push({ g: unitBox, p: [win.x + ww / 2, win.y, face + 0.05], s: [0.1, wh + 0.1, 0.1] })
    b.timber.push({ g: unitBox, p: [win.x, win.y, face + 0.048], s: [0.04, wh, 0.04] })
    b.timber.push({ g: unitBox, p: [win.x, win.y, face + 0.048], s: [ww, 0.04, 0.04] })
    b.stone.push({ g: unitBox, p: [win.x, win.y - wh / 2 - 0.08, face + 0.12], s: [ww + 0.3, 0.08, 0.28] })
    if (win.box) {
      b.timber.push({ g: unitBox, p: [win.x, win.y - wh / 2 - 0.26, face + 0.22], s: [ww, 0.24, 0.3] })
      for (let i = -1; i <= 1; i++) {
        b.plants.push({ g: blobFlat, p: [win.x + i * ww * 0.3, win.y - wh / 2 - 0.1, face + 0.24], s: [0.16, 0.13, 0.14] })
      }
    }
  }

  // Downpipe with elbow: blackened steel.
  const px = w / 2 - 0.28
  b.steel.push({ g: unitCylinder, p: [px, h / 2, face + 0.12], s: [0.055, h, 0.055] })
  b.steel.push({ g: unitCylinder, p: [px, h - 0.08, face - 0.1], r: [Math.PI / 2, 0, 0], s: [0.055, 0.5, 0.055] })
  b.steel.push({ g: unitBox, p: [px, 1.4, face + 0.1], s: [0.14, 0.08, 0.1] })
  b.steel.push({ g: unitBox, p: [px, h - 1, face + 0.1], s: [0.14, 0.08, 0.1] })

  // Wall vent.
  if (vent) {
    b.steel.push({ g: unitBox, p: [-w / 2 + 0.6, h - 0.7, face + 0.05], s: [0.34, 0.34, 0.08] })
  }

  // Chimney with cap.
  if (chimney) {
    b.stone.push({ g: unitBox, p: [w * 0.28, h + gable + 0.7, -d * 0.12], s: [0.55, 1.9, 0.55] })
    b.steel.push({ g: unitBox, p: [w * 0.28, h + gable + 1.72, -d * 0.12], s: [0.72, 0.1, 0.72] })
  }

  // Awning over the shopfront.
  if (awning) {
    b.cloth.push({ g: unitPlane, p: [0, 2.92, face + 0.62], r: [-Math.PI / 2 + 0.45, 0, 0], s: [Math.min(w - 1, 5.4), 1.35, 1] })
    for (const sx of [-1, 1]) {
      b.steel.push({ g: unitCylinder, p: [sx * Math.min(w - 1, 5.4) * 0.46, 2.7, face + 0.62], r: [0.45, 0, 0], s: [0.035, 1.4, 0.035] })
    }
  }

  // Balcony with rail.
  if (balcony) {
    const bx = -w * 0.22
    b.timber.push({ g: unitBox, p: [bx, h * 0.62, face + 0.5], s: [2.5, 0.12, 1.05] })
    for (const sx of [-1, -0.33, 0.33, 1]) {
      b.timber.push({ g: unitBox, p: [bx + sx * 1.18, h * 0.62 + 0.42, face + 0.95], s: [0.07, 0.84, 0.07] })
    }
    b.timber.push({ g: unitBox, p: [bx, h * 0.62 + 0.84, face + 0.95], s: [2.5, 0.09, 0.09] })
    for (const sx of [-1, 1]) {
      b.timber.push({ g: unitBox, p: [bx + sx * 1.1, h * 0.62 - 0.35, face + 0.25], r: [0.7, 0, 0], s: [0.09, 0.09, 0.75] })
    }
  }

  return b
}

export function Building(props: BuildingProps) {
  const { position, rotY = 0, fascia, sign, windows = [], door = 0, d } = props

  const merged = useMemo(() => {
    const b = buildParts(props)
    return {
      plaster: mergeParts(b.plaster),
      timber: mergeParts(b.timber),
      stone: mergeParts(b.stone),
      roof: mergeParts(b.roof),
      steel: mergeParts(b.steel),
      cloth: mergeParts(b.cloth),
      plants: mergeParts(b.plants),
      glassLit: mergeParts(b.glassLit),
      glassDark: mergeParts(b.glassDark),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const face = d / 2
  const litWindows = windows.filter((w) => w.lit)

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {merged.plaster && (
        <mesh geometry={merged.plaster} material={cel({ color: props.plasterTone ?? palette.plaster })} castShadow receiveShadow />
      )}
      {merged.timber && <mesh geometry={merged.timber} material={cel({ color: palette.timberDark })} castShadow receiveShadow />}
      {merged.stone && <mesh geometry={merged.stone} material={cel({ color: palette.stone })} castShadow receiveShadow />}
      {merged.roof && <mesh geometry={merged.roof} material={cel({ color: palette.roof })} castShadow receiveShadow />}
      {merged.steel && <mesh geometry={merged.steel} material={cel({ color: palette.steel })} castShadow />}
      {merged.cloth && <mesh geometry={merged.cloth} material={cel({ color: palette.parchment, side: THREE.DoubleSide })} castShadow />}
      {merged.plants && <mesh geometry={merged.plants} material={cel({ color: palette.moss, flat: true })} />}
      {merged.glassDark && <mesh geometry={merged.glassDark} material={cel({ color: palette.windowDark })} />}
      {merged.glassLit && (
        <mesh
          geometry={merged.glassLit}
          material={cel({ color: palette.windowLit, emissive: palette.windowLit, emissiveIntensity: 0.55 })}
        />
      )}

      {/* Interior vignettes: flat layers behind every lit pane, so windows read as rooms. */}
      {litWindows.map((win, i) => (
        <InteriorVignette key={i} x={win.x} y={win.y} z={face} w={win.w ?? 0.95} h={win.h ?? 1.15} />
      ))}

      {/* Clustered lights by the door. */}
      {door !== null && (
        <>
          <DoorLamp position={[door - 1.05, 2.35, face + 0.18]} />
          <DoorLamp position={[door + 1.05, 2.35, face + 0.18]} />
        </>
      )}

      {fascia && (
        <mesh position={[0, 3.42, face + 0.09]}>
          <planeGeometry args={[Math.min(props.w - 0.6, 7), 0.62]} />
          <meshBasicMaterial map={makeFascia(fascia)} />
        </mesh>
      )}

      {sign && <BracketSign text={sign} position={[door !== null ? door + 1.9 : 0, 3.05, face + 0.02]} />}
    </group>
  )
}

/** Two or three flat layers ~0.5 m behind the glass: back wall, shelf, lamp. */
function InteriorVignette({ x, y, z, w, h }: { x: number; y: number; z: number; w: number; h: number }) {
  const wall = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.windowLit).multiplyScalar(0.42) }), [])
  const shelf = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.ink).multiplyScalar(1.4) }), [])
  const lampMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.lampGlow).multiplyScalar(1.4) }),
    [],
  )
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0, -0.62]} material={wall}>
        <planeGeometry args={[w + 0.5, h + 0.5]} />
      </mesh>
      <mesh position={[w * 0.16, -h * 0.18, -0.42]} material={shelf}>
        <planeGeometry args={[w * 0.7, h * 0.3]} />
      </mesh>
      <mesh position={[-w * 0.2, h * 0.26, -0.3]} material={lampMat}>
        <circleGeometry args={[0.075, 10]} />
      </mesh>
    </group>
  )
}

export function DoorLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh material={cel({ color: palette.steel })} position={[0, 0.12, -0.06]}>
        <boxGeometry args={[0.07, 0.3, 0.2]} />
      </mesh>
      <mesh material={cel({ color: palette.lampGlow, emissive: palette.lampGlow, emissiveIntensity: 1.4 })}>
        <sphereGeometry args={[0.085, 10, 8]} />
      </mesh>
      <GlowSprite position={[0, 0, 0.12]} color={palette.lampGlow} size={1.15} opacity={0.5} />
    </group>
  )
}

export function BracketSign({ text, position }: { text: string; position: [number, number, number] }) {
  const tex = makeBraketSign(text)
  return (
    <group position={position}>
      <mesh material={cel({ color: palette.steel })} position={[0, 0.32, 0.42]}>
        <boxGeometry args={[0.05, 0.05, 0.95]} />
      </mesh>
      <mesh material={cel({ color: palette.steel })} position={[0, 0.12, 0.72]}>
        <boxGeometry args={[0.04, 0.4, 0.04]} />
      </mesh>
      <mesh position={[0, -0.32, 0.72]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.85, 0.85]} />
        <meshBasicMaterial map={tex} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/** Catenary cable spanning the street, optionally carrying a cloth banner. */
export function CableSpan({
  from,
  to,
  sag = 1.1,
  banner,
}: {
  from: [number, number, number]
  to: [number, number, number]
  sag?: number
  banner?: string
}) {
  const { tube, mid } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const c = new THREE.Vector3(...to)
    const m = a.clone().add(c).multiplyScalar(0.5)
    m.y -= sag
    const curve = new THREE.QuadraticBezierCurve3(a, m, c)
    return { tube: new THREE.TubeGeometry(curve, 20, 0.022, 5), mid: curve.getPoint(0.5) }
  }, [from, to, sag])

  return (
    <group>
      <mesh geometry={tube} material={cel({ color: palette.steel })} />
      {banner && (
        <mesh position={[mid.x, mid.y - 0.62, mid.z]}>
          <planeGeometry args={[4.6, 1.1]} />
          <meshBasicMaterial map={makeBanner(banner)} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

/** A slow wisp of steam from one vent. Removed under reduced motion. */
export function SmokeWisp({ position }: { position: [number, number, number] }) {
  const reducedMotion = useWorld((s) => s.reducedMotion)
  const group = useRef<THREE.Group>(null)
  const mats = useMemo(
    () =>
      Array.from({ length: 5 }, () => new THREE.SpriteMaterial({
        map: radialGlow(palette.paper, 0.5),
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      })),
    [],
  )

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.children.forEach((child, i) => {
      const phase = (t * 0.16 + i / 5) % 1
      child.position.set(Math.sin(phase * 5 + i) * 0.5 * phase, phase * 4.2, 0)
      const s = 0.5 + phase * 1.6
      child.scale.set(s, s, 1)
      ;(mats[i] as THREE.SpriteMaterial).opacity = 0.22 * (1 - phase)
    })
  })

  if (reducedMotion) return null
  return (
    <group position={position} ref={group}>
      {mats.map((m, i) => (
        <sprite key={i} material={m} />
      ))}
    </group>
  )
}
