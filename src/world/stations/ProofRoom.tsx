import { useMemo } from 'react'
import { Outlines } from '@react-three/drei'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { makeSign } from '../../core/textures'
import { useWorld } from '../../core/store'
import { makeInteractable, useInteractable } from '../../core/interact'
import { stamp } from '../../core/audio'
import { mergeParts, type Part } from '../merge'
import { unitBox } from '../shared'
import { GlowSprite } from '../props/Glow'
import { STATIONS } from '../layout'
import { BRAND } from '../../brand.config'

/**
 * VOICE: The Proof Room. A small half-open room off the street where proofs
 * are read aloud before anything ships. Benches, a lectern, a hanging lamp.
 */
export function ProofRoom() {
  const pos = STATIONS.proofRoom
  const collect = useWorld((s) => s.collect)
  const setPanel = useWorld((s) => s.setPanel)

  const entry = useMemo(
    () =>
      makeInteractable('voice', [pos[0], pos[1] + 1, pos[2] + 1], 3.2, 'Press E · Read the proofs aloud', () => {
        collect('voice')
        setPanel('voice')
        stamp()
      }),
    [pos, collect, setPanel],
  )
  useInteractable(entry)

  const merged = useMemo(() => {
    const timber: Part[] = [
      // Four posts and the roof frame of the half-open room.
      { g: unitBox, p: [-2.2, 1.5, -1.8], s: [0.18, 3.0, 0.18] },
      { g: unitBox, p: [2.2, 1.5, -1.8], s: [0.18, 3.0, 0.18] },
      { g: unitBox, p: [-2.2, 1.5, 1.8], s: [0.18, 3.0, 0.18] },
      { g: unitBox, p: [2.2, 1.5, 1.8], s: [0.18, 3.0, 0.18] },
      { g: unitBox, p: [0, 2.96, -1.8], s: [4.7, 0.16, 0.16] },
      { g: unitBox, p: [0, 2.96, 1.8], s: [4.7, 0.16, 0.16] },
      { g: unitBox, p: [-2.2, 2.96, 0], s: [0.16, 0.16, 3.8] },
      { g: unitBox, p: [2.2, 2.96, 0], s: [0.16, 0.16, 3.8] },
      // Benches.
      { g: unitBox, p: [-1.1, 0.42, 0.6], r: [0, 0.12, 0], s: [1.9, 0.08, 0.42] },
      { g: unitBox, p: [-1.5, 0.21, 0.6], s: [0.1, 0.42, 0.38] },
      { g: unitBox, p: [-0.6, 0.21, 0.65], s: [0.1, 0.42, 0.38] },
      { g: unitBox, p: [1.2, 0.42, 0.9], r: [0, -0.2, 0], s: [1.9, 0.08, 0.42] },
      { g: unitBox, p: [0.8, 0.21, 0.9], s: [0.1, 0.42, 0.38] },
      { g: unitBox, p: [1.7, 0.21, 0.85], s: [0.1, 0.42, 0.38] },
      // Lectern.
      { g: unitBox, p: [0, 0.62, -1.0], s: [0.24, 1.24, 0.24] },
      { g: unitBox, p: [0, 1.28, -0.95], r: [-0.4, 0, 0], s: [0.95, 0.06, 0.66] },
    ]
    const plaster: Part[] = [
      // Back and side half-walls: half-open to the street.
      { g: unitBox, p: [0, 1.4, -2.0], s: [4.8, 2.8, 0.22] },
      { g: unitBox, p: [-2.34, 1.1, -0.6], s: [0.22, 2.2, 3.0] },
      { g: unitBox, p: [2.34, 0.8, -0.6], s: [0.22, 1.6, 3.0] },
    ]
    const roof: Part[] = [
      { g: unitBox, p: [0, 3.2, 0.1], r: [0.13, 0, 0], s: [5.1, 0.14, 4.6] },
    ]
    const stone: Part[] = [{ g: unitBox, p: [0, 0.05, 0], s: [4.9, 0.12, 4.2] }]
    return {
      timber: mergeParts(timber),
      plaster: mergeParts(plaster),
      roof: mergeParts(roof),
      stone: mergeParts(stone),
    }
  }, [])

  const proofTex = makeSign(BRAND.voice[0], {
    sub: 'Read aloud before anything ships',
    bg: palette.paper,
    border: palette.timberDark,
    accentRule: true,
  })

  return (
    <group position={pos}>
      {merged.timber && (
        <mesh geometry={merged.timber} material={cel({ color: palette.timberDark })} castShadow receiveShadow>
          <Outlines thickness={2.2} color={palette.ink} screenspace />
        </mesh>
      )}
      {merged.plaster && <mesh geometry={merged.plaster} material={cel({ color: palette.plaster })} castShadow receiveShadow />}
      {merged.roof && <mesh geometry={merged.roof} material={cel({ color: palette.roof })} castShadow />}
      {merged.stone && <mesh geometry={merged.stone} material={cel({ color: palette.stoneDark })} receiveShadow />}

      {/* The proof sheet on the lectern. */}
      <mesh position={[0, 1.33, -0.93]} rotation={[-Math.PI / 2 + 0.4 + Math.PI, 0, 0]}>
        <planeGeometry args={[0.8, 0.55]} />
        <meshBasicMaterial map={proofTex} />
      </mesh>

      {/* The hanging lamp: one of the world's real lights. */}
      <group position={[0, 2.9, -0.2]}>
        <mesh material={cel({ color: palette.steel })} position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
        </mesh>
        <mesh material={cel({ color: palette.steel })} position={[0, -0.55, 0]}>
          <coneGeometry args={[0.26, 0.22, 10]} />
        </mesh>
        <mesh
          material={cel({ color: palette.lampGlow, emissive: palette.lampGlow, emissiveIntensity: 1.6 })}
          position={[0, -0.62, 0]}
        >
          <sphereGeometry args={[0.08, 10, 8]} />
        </mesh>
        <GlowSprite position={[0, -0.66, 0]} color={palette.lampGlow} size={1.5} opacity={0.6} />
        <pointLight color={palette.lampGlow} intensity={5} distance={7} decay={2} position={[0, -0.7, 0]} />
      </group>

      {/* Accent ring at the threshold. */}
      <mesh material={cel({ color: palette.accent, bands: 2 })} position={[0, 0.13, 2.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.82, 24]} />
      </mesh>
    </group>
  )
}
