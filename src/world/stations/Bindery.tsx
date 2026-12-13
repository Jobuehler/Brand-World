import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Outlines } from '@react-three/drei'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { makeFascia, monogram } from '../../core/textures'
import { allCollected, collectedCount, fridayRun, useWorld } from '../../core/store'
import { makeInteractable, useInteractable } from '../../core/interact'
import { unlockChord } from '../../core/audio'
import { GlowSprite } from '../props/Glow'
import { Building } from '../props/Structures'
import { STATIONS } from '../layout'
import { BRAND } from '../../brand.config'

/**
 * THE FINAL BUILDING: The Bindery. The locked landmark at the end of the
 * row, doors chained, a single oxblood light behind the glass above the
 * entrance. It opens when every Signature has been collected, because that
 * is what a bindery does: it gathers the folded sections and makes them one
 * book.
 */
export function Bindery() {
  const center = STATIONS.bindery.center
  const tokens = useWorld((s) => s.tokens)
  const opened = useWorld((s) => s.binderyOpened)
  const openBindery = useWorld((s) => s.openBindery)
  const setPanel = useWorld((s) => s.setPanel)
  const setBookOpen = useWorld((s) => s.setBookOpen)
  const unlocked = allCollected(tokens)
  const remaining = 4 - collectedCount(tokens)

  const doorL = useRef<THREE.Group>(null)
  const doorR = useRef<THREE.Group>(null)
  const skylightMat = useRef<THREE.MeshBasicMaterial>(null)

  const label = opened
    ? 'Press E · Open the Brand Book'
    : unlocked
      ? 'Press E · Unchain the Bindery'
      : remaining === 1
        ? `Press E · Try the doors. One ${BRAND.tokenSingular} remains`
        : `Press E · Try the doors. ${remaining} ${BRAND.tokenName} remain`

  const entry = useMemo(
    () =>
      makeInteractable('bindery', [STATIONS.bindery.door[0] + 1.2, 4, STATIONS.bindery.door[2]], 3.4, label, () => {
        if (unlocked && !useWorld.getState().binderyOpened) {
          openBindery()
          unlockChord()
          setBookOpen(true)
        } else if (unlocked) {
          setBookOpen(true)
        } else {
          setPanel('bindery')
        }
      }),
    [label, unlocked, openBindery, setPanel, setBookOpen],
  )
  useInteractable(entry)

  useFrame((state, dt) => {
    // Doors swing open once unchained.
    const target = opened ? 1.35 : 0
    if (doorL.current) doorL.current.rotation.y += (target - doorL.current.rotation.y) * Math.min(1, dt * 1.4)
    if (doorR.current) doorR.current.rotation.y += (-target - doorR.current.rotation.y) * Math.min(1, dt * 1.4)
    // The skylight comes alight during the Friday Run.
    if (skylightMat.current) {
      const pulse = fridayRun.active ? 1.5 + Math.sin(state.clock.elapsedTime * 3) * 0.3 : 0.35
      skylightMat.current.color.set(palette.lampGlow).multiplyScalar(pulse)
    }
  })

  const face = 50.4 // world x of the west facade

  return (
    <group>
      {/* The mass of the building, facade turned to face west down the street. */}
      <Building
        position={[center[0], center[1], center[2]]}
        rotY={-Math.PI / 2}
        w={13}
        d={11}
        h={6.2}
        gable={3.4}
        door={null}
        plasterTone={palette.plasterWarm}
        windows={[
          { x: -4.2, y: 2.2, lit: false },
          { x: 4.2, y: 2.2, lit: false },
          { x: -4.2, y: 4.6, lit: false, w: 0.8, h: 0.9 },
          { x: 4.2, y: 4.6, lit: false, w: 0.8, h: 0.9 },
        ]}
        chimney
        vent
      />

      {/* Portal group on the west facade. */}
      <group position={[face, 3, center[2]]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Door surround. */}
        <mesh material={cel({ color: palette.stone })} position={[0, 1.7, 0.12]} castShadow>
          <boxGeometry args={[3.4, 3.6, 0.35]} />
          <Outlines thickness={2.2} color={palette.ink} screenspace />
        </mesh>
        <mesh material={cel({ color: palette.stone })} position={[0, 0.06, 0.5]}>
          <boxGeometry args={[4.2, 0.12, 1.3]} />
        </mesh>
        {/* Double doors, hinged at the outer edges. */}
        <group ref={doorL} position={[-1.32, 0, 0.3]}>
          <mesh material={cel({ color: palette.timberDark })} position={[0.66, 1.62, 0]} castShadow>
            <boxGeometry args={[1.3, 3.1, 0.12]} />
          </mesh>
          <mesh material={cel({ color: palette.metal, bands: 2 })} position={[1.14, 1.6, 0.08]}>
            <boxGeometry args={[0.06, 0.34, 0.06]} />
          </mesh>
        </group>
        <group ref={doorR} position={[1.32, 0, 0.3]}>
          <mesh material={cel({ color: palette.timberDark })} position={[-0.66, 1.62, 0]} castShadow>
            <boxGeometry args={[1.3, 3.1, 0.12]} />
          </mesh>
          <mesh material={cel({ color: palette.metal, bands: 2 })} position={[-1.14, 1.6, 0.08]}>
            <boxGeometry args={[0.06, 0.34, 0.06]} />
          </mesh>
        </group>

        {/* The chain across the doors, gone once the Bindery opens. */}
        {!opened && (
          <group position={[0, 1.55, 0.42]}>
            <mesh material={cel({ color: palette.steel })} rotation={[0, 0, 0.42]}>
              <cylinderGeometry args={[0.045, 0.045, 2.9, 6]} />
            </mesh>
            <mesh material={cel({ color: palette.steel })} rotation={[0, 0, -0.42]}>
              <cylinderGeometry args={[0.045, 0.045, 2.9, 6]} />
            </mesh>
            <mesh material={cel({ color: palette.metal, bands: 2 })} position={[0, -0.16, 0.06]}>
              <boxGeometry args={[0.3, 0.4, 0.14]} />
            </mesh>
          </group>
        )}

        {/* Warm interior revealed behind the opened doors. */}
        {opened && (
          <>
            <mesh position={[0, 1.7, -0.4]}>
              <planeGeometry args={[2.6, 3.2]} />
              <meshBasicMaterial color={new THREE.Color(palette.windowLit).multiplyScalar(0.75)} />
            </mesh>
            <mesh position={[0, 1.0, -0.2]}>
              <planeGeometry args={[1.1, 1.5]} />
              <meshBasicMaterial color={new THREE.Color(palette.accent).multiplyScalar(1.3)} />
            </mesh>
            <GlowSprite position={[0, 1.6, 0.8]} color={palette.windowLit} size={4} opacity={0.55} />
          </>
        )}

        {/* The single oxblood light behind the glass above the entrance. */}
        <group position={[0, 4.1, 0.16]}>
          <mesh material={cel({ color: palette.timberDark })}>
            <boxGeometry args={[1.1, 1.1, 0.14]} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[0.84, 0.84]} />
            <meshBasicMaterial color={new THREE.Color(palette.accent).multiplyScalar(unlocked ? 2.4 : 1.5)} />
          </mesh>
          <GlowSprite position={[0, 0, 0.35]} color={palette.accentBright} size={unlocked ? 3.4 : 2.2} opacity={0.75} />
          {/* One of the world's three real point lights. */}
          <pointLight color={palette.accentBright} intensity={unlocked ? 14 : 6} distance={12} decay={2} position={[0, 0, 0.6]} />
        </group>

        {/* The secondary line, set above the door in the display face. */}
        <mesh position={[0, 5.25, 0.14]}>
          <planeGeometry args={[5.6, 0.7]} />
          <meshBasicMaterial map={makeFascia(BRAND.secondaryLine, palette.parchment, palette.timberDark, true)} />
        </mesh>

        {/* Monogram in the gable. */}
        <mesh position={[0, 7.6, 0.1]}>
          <planeGeometry args={[1.7, 1.7]} />
          <meshBasicMaterial map={monogram()} transparent />
        </mesh>
      </group>

      {/* Skylight strip in the roof: alight when the Friday Run crosses. */}
      <mesh position={[center[0], 10.7, center[2]]} rotation={[-Math.PI / 2 + 0.3, 0, Math.PI / 2]}>
        <planeGeometry args={[7.5, 1.6]} />
        <meshBasicMaterial ref={skylightMat} color={palette.lampGlow} />
      </mesh>
    </group>
  )
}
