import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Outlines } from '@react-three/drei'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { useWorld } from '../../core/store'
import { makeInteractable, useInteractable } from '../../core/interact'
import { stamp } from '../../core/audio'
import { STATIONS } from '../layout'

/**
 * COLOUR & MATERIAL: The Ink Cabinet. A tall standing cabinet of shallow
 * drawers. Pull a drawer, take a swatch. One drawer of oxblood opens slower
 * than the others.
 */

const ROWS = 7
const COLS = 2
const OXBLOOD_INDEX = 9 // row 4, right column

export function InkCabinet() {
  const pos = STATIONS.inkCabinet
  const collect = useWorld((s) => s.collect)
  const setPanel = useWorld((s) => s.setPanel)
  const drawers = useRef<THREE.Group>(null)
  const anim = useRef({ t: -1 })

  const entry = useMemo(
    () =>
      makeInteractable('colour', [pos[0], pos[1] + 1, pos[2] + 0.6], 2.9, 'Press E · Pull a drawer', () => {
        collect('colour')
        setPanel('colour')
        stamp()
        anim.current.t = 0
      }),
    [pos, collect, setPanel],
  )
  useInteractable(entry)

  useFrame((_, dt) => {
    const group = drawers.current
    if (!group || anim.current.t < 0) return
    anim.current.t += dt
    const t = anim.current.t
    group.children.forEach((child, i) => {
      const isOx = i === OXBLOOD_INDEX
      // Ordinary drawers glide out and back. The oxblood one opens slower.
      const speed = isOx ? 0.32 : 1.1
      const phase = Math.min(t * speed, 2)
      const open = phase < 1 ? phase : Math.max(0, 2 - phase)
      const ease = open * open * (3 - 2 * open)
      const depth = isOx ? 0.3 : 0.2
      child.position.z = 0.14 + ease * depth * (i % 3 === 0 || isOx ? 1 : 0.55)
    })
    if (t > 8) anim.current.t = -1
  })

  const drawerFaces = useMemo(() => {
    const faces: { p: [number, number, number]; ox: boolean }[] = []
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const i = row * COLS + col
        faces.push({
          p: [(col - 0.5) * 0.62, 0.42 + row * 0.27, 0],
          ox: i === OXBLOOD_INDEX,
        })
      }
    }
    return faces
  }, [])

  return (
    <group position={pos}>
      {/* Cabinet carcass. */}
      <mesh material={cel({ color: palette.timber })} position={[0, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 2.5, 0.55]} />
        <Outlines thickness={2.4} color={palette.ink} screenspace />
      </mesh>
      <mesh material={cel({ color: palette.timberDark })} position={[0, 2.54, 0]}>
        <boxGeometry args={[1.62, 0.09, 0.66]} />
      </mesh>
      <mesh material={cel({ color: palette.timberDark })} position={[0, 0.06, 0]}>
        <boxGeometry args={[1.62, 0.12, 0.66]} />
      </mesh>
      {/* Shallow drawers. The oxblood one is the only accent in the street. */}
      <group ref={drawers} position={[0, 0, 0.14]}>
        {drawerFaces.map((f, i) => (
          <group key={i} position={f.p}>
            <mesh material={f.ox ? cel({ color: palette.accent }) : cel({ color: palette.parchment })} castShadow>
              <boxGeometry args={[0.56, 0.21, 0.3]} />
            </mesh>
            <mesh material={cel({ color: palette.metal, bands: 2 })} position={[0, 0, 0.16]}>
              <boxGeometry args={[0.14, 0.03, 0.02]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Swatch cards resting on top. */}
      {[palette.paper, palette.parchment, palette.slate].map((tone, i) => (
        <mesh key={i} material={cel({ color: tone })} position={[-0.4 + i * 0.34, 2.62, 0.05]} rotation={[0, (i - 1) * 0.3, 0]}>
          <boxGeometry args={[0.26, 0.015, 0.36]} />
        </mesh>
      ))}
      <mesh material={cel({ color: palette.accent })} position={[0.52, 2.62, 0.02]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.26, 0.015, 0.36]} />
      </mesh>
      {/* Accent inlay strip before the cabinet. */}
      <mesh material={cel({ color: palette.accent, bands: 2 })} position={[0, 0.014, 0.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.82, 24]} />
      </mesh>
    </group>
  )
}
