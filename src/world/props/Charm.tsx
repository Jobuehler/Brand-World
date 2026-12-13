import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Outlines } from '@react-three/drei'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { makeSign } from '../../core/textures'
import { playerPos, useWorld } from '../../core/store'
import { makeInteractable, useInteractable } from '../../core/interact'
import { CHARM_POS } from '../layout'

/**
 * SIGNATURE CHARM: a brass composing stick left on the parapet of the
 * arrival level, holding a single set line of type in the accent colour.
 * Picking it up reads the line. Setting it down leaves it where it was
 * placed.
 */
export function Charm() {
  const held = useWorld((s) => s.charmHeld)
  const setCharmHeld = useWorld((s) => s.setCharmHeld)
  const setPanel = useWorld((s) => s.setPanel)
  const group = useRef<THREE.Group>(null)
  const restPos = useRef(new THREE.Vector3(...CHARM_POS))
  const interactPos = useMemo(() => new THREE.Vector3(...CHARM_POS), [])

  const entry = useMemo(
    () =>
      makeInteractable(
        'charm',
        [interactPos.x, interactPos.y, interactPos.z],
        held ? 2.6 : 2.2,
        held ? 'Press E · Set the composing stick down' : 'Press E · Pick up the composing stick',
        () => {
          const wasHeld = useWorld.getState().charmHeld
          if (wasHeld) {
            // Leave it exactly where it was placed.
            restPos.current.set(playerPos.x + 0.5, playerPos.y - 0.72, playerPos.z + 0.4)
            setCharmHeld(false)
          } else {
            setCharmHeld(true)
            setPanel('charm')
          }
        },
      ),
    [held, interactPos, setCharmHeld, setPanel],
  )
  useInteractable(entry)

  useFrame((state) => {
    const g = group.current
    if (!g) return
    if (held) {
      // Carried at the hip, trailing half a step behind.
      const t = state.clock.elapsedTime
      g.position.set(
        playerPos.x + Math.sin(t * 1.4) * 0.04 + 0.42,
        playerPos.y - 0.25 + Math.sin(t * 2.2) * 0.025,
        playerPos.z + 0.3,
      )
      g.rotation.y += 0.01
    } else {
      g.position.copy(restPos.current)
      g.rotation.y = 0.5
    }
    // The interaction point follows the stick.
    interactPos.copy(g.position)
    entry.position.copy(g.position)
  })

  const lineTex = makeSign('Made slowly.', {
    bg: palette.accent,
    fg: palette.paper,
    border: palette.accent,
    w: 256,
    h: 64,
  })

  return (
    <group ref={group} position={CHARM_POS}>
      {/* Brass body of the composing stick. */}
      <mesh material={cel({ color: palette.metal, bands: 2 })} castShadow>
        <boxGeometry args={[0.46, 0.035, 0.14]} />
        <Outlines thickness={2} color={palette.ink} screenspace />
      </mesh>
      <mesh material={cel({ color: palette.metal, bands: 2 })} position={[0, 0.035, -0.06]}>
        <boxGeometry args={[0.46, 0.05, 0.02]} />
      </mesh>
      <mesh material={cel({ color: palette.metal, bands: 2 })} position={[-0.21, 0.035, 0]}>
        <boxGeometry args={[0.04, 0.05, 0.14]} />
      </mesh>
      {/* The single set line of type, in the accent colour. */}
      <mesh position={[0.02, 0.045, 0.01]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.36, 0.075]} />
        <meshBasicMaterial map={lineTex} />
      </mesh>
    </group>
  )
}
