import { useMemo } from 'react'
import { Outlines } from '@react-three/drei'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { makeSign } from '../../core/textures'
import { useWorld } from '../../core/store'
import { makeInteractable, useInteractable } from '../../core/interact'
import { stamp } from '../../core/audio'
import { STATIONS } from '../layout'
import { BRAND } from '../../brand.config'

/**
 * POSITIONING: The Reading Terrace. The highest level, open to the sky, a
 * single reading stand on the parapet. From here the whole market below is
 * visible. Gives positioning and ambition.
 */
export function ReadingTerrace() {
  const pos = STATIONS.readingStand
  const collect = useWorld((s) => s.collect)
  const setPanel = useWorld((s) => s.setPanel)

  const entry = useMemo(
    () =>
      makeInteractable('positioning', [pos[0], pos[1] + 1, pos[2]], 3.2, 'Press E · Read the market from the parapet', () => {
        collect('positioning')
        setPanel('positioning')
        stamp()
      }),
    [pos, collect, setPanel],
  )
  useInteractable(entry)

  const pageTex = makeSign(BRAND.name, {
    sub: 'Positioning, read against the whole market',
    bg: palette.paper,
    border: palette.metal,
    accentRule: true,
  })

  return (
    <group position={pos}>
      {/* Stone base and timber stand. */}
      <mesh material={cel({ color: palette.stone })} position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.28, 1.1]} />
        <Outlines thickness={2.4} color={palette.ink} screenspace />
      </mesh>
      <mesh material={cel({ color: palette.timberDark })} position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[0.22, 1.1, 0.22]} />
      </mesh>
      <mesh material={cel({ color: palette.timberDark })} position={[0, 1.32, 0.05]} rotation={[-0.42, 0, 0]} castShadow>
        <boxGeometry args={[1.05, 0.07, 0.78]} />
        <Outlines thickness={2.4} color={palette.ink} screenspace />
      </mesh>
      {/* The open ledger. */}
      <mesh position={[0, 1.375, 0.07]} rotation={[-Math.PI / 2 + 0.42 + Math.PI, 0, 0]}>
        <planeGeometry args={[0.9, 0.6]} />
        <meshBasicMaterial map={pageTex} />
      </mesh>
      {/* Accent ribbon: the one focal touch. */}
      <mesh material={cel({ color: palette.accent })} position={[0.18, 1.12, 0.36]} rotation={[0.2, 0, 0.08]}>
        <boxGeometry args={[0.07, 0.5, 0.015]} />
      </mesh>
      {/* Accent inlay ring in the paving: this place matters. */}
      <mesh material={cel({ color: palette.accent, bands: 2 })} position={[0, 0.012, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 0.98, 26]} />
      </mesh>
    </group>
  )
}
