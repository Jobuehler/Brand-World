import * as THREE from 'three'
import { useMemo } from 'react'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { makeFascia } from '../../core/textures'
import { useWorld } from '../../core/store'
import { makeInteractable, useInteractable, type Interactable } from '../../core/interact'
import { stamp } from '../../core/audio'
import { mergeParts, type Part } from '../merge'
import { unitBox, unitCylinder } from '../shared'
import { GlowSprite } from '../props/Glow'
import { BracketSign } from '../props/Structures'
import { STATIONS } from '../layout'
import { BRAND } from '../../brand.config'

/**
 * SERVICES: The Atelier Row. An arcade of five workshop bays along the
 * middle street, one per service, each with its own bracket sign and lit
 * interior.
 */

const ROW = STATIONS.atelierRow
const WIDTH = ROW.xEnd - ROW.xStart
const BAY_W = WIDTH / ROW.bays
const CENTER_X = (ROW.xStart + ROW.xEnd) / 2
const FRONT_LOCAL = 4.5 // local z of the arcade face; building runs to -4.5

function BayInterior({ x, index }: { x: number; index: number }) {
  const back = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.windowLit).multiplyScalar(0.36) }),
    [],
  )
  const silhouette = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.ink).multiplyScalar(1.5) }),
    [],
  )
  const lampMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.lampGlow).multiplyScalar(1.5) }),
    [],
  )
  return (
    <group position={[x, 0, 0]}>
      {/* Lit back wall of the bay. */}
      <mesh position={[0, 2.1, -3.9]} material={back}>
        <planeGeometry args={[BAY_W - 1.1, 3.6]} />
      </mesh>
      {/* Workbench and tool silhouettes: flat layers, never a glowing rectangle. */}
      <mesh position={[index % 2 === 0 ? -0.8 : 0.7, 1.05, -3.5]} material={silhouette}>
        <planeGeometry args={[2.1, 1.15]} />
      </mesh>
      <mesh position={[index % 2 === 0 ? 0.9 : -1.0, 2.5, -3.7]} material={silhouette}>
        <planeGeometry args={[1.0, 0.75]} />
      </mesh>
      {/* Hanging lamp. */}
      <mesh position={[0, 3.35, -2.6]} material={lampMat}>
        <circleGeometry args={[0.11, 10]} />
      </mesh>
      <GlowSprite position={[0, 3.2, -2.4]} color={palette.lampGlow} size={2.2} opacity={0.5} />
      {/* Warm pool on the bay floor. */}
      <GlowSprite position={[0, 0.4, -1.6]} color={palette.lampGlow} size={2.6} opacity={0.22} />
    </group>
  )
}

export function AtelierRow() {
  const collect = useWorld((s) => s.collect)
  const setPanel = useWorld((s) => s.setPanel)

  const entries = useMemo<Interactable[]>(
    () =>
      BRAND.services.map((service, i) =>
        makeInteractable(
          `services-${i}`,
          [ROW.xStart + BAY_W * (i + 0.5), 4, ROW.front + 1],
          2.8,
          `Press E · Study ${service.title}`,
          () => {
            collect('services')
            setPanel('services')
            stamp()
          },
        ),
      ),
    [collect, setPanel],
  )
  // Register each bay separately so the whole row is interactive.
  useInteractable(entries[0])
  useInteractable(entries[1])
  useInteractable(entries[2])
  useInteractable(entries[3])
  useInteractable(entries[4])

  const merged = useMemo(() => {
    const plaster: Part[] = [
      // Rear wall and bay dividers.
      { g: unitBox, p: [0, 2.9, -4.3], s: [WIDTH + 1.4, 5.8, 0.42] },
    ]
    for (let i = 1; i < ROW.bays; i++) {
      plaster.push({ g: unitBox, p: [-WIDTH / 2 + i * BAY_W, 2.2, -1.8], s: [0.3, 4.4, 5.2] })
    }
    const stone: Part[] = [
      { g: unitBox, p: [0, 0.06, 0], s: [WIDTH + 1.6, 0.14, 9.4] },
    ]
    const timber: Part[] = [
      // Front lintel and roof beams.
      { g: unitBox, p: [0, 4.62, FRONT_LOCAL - 0.2], s: [WIDTH + 1.5, 0.3, 0.3] },
    ]
    // Stone piers between bays.
    for (let i = 0; i <= ROW.bays; i++) {
      stone.push({ g: unitBox, p: [-WIDTH / 2 + i * BAY_W, 2.35, FRONT_LOCAL - 0.25], s: [0.55, 4.7, 0.55] })
      stone.push({ g: unitBox, p: [-WIDTH / 2 + i * BAY_W, 0.35, FRONT_LOCAL - 0.25], s: [0.75, 0.7, 0.75] })
    }
    // Rafters under the mono-pitch roof.
    const rafterCount = Math.floor(WIDTH / 1.1)
    for (let i = 0; i <= rafterCount; i++) {
      timber.push({
        g: unitBox,
        p: [-WIDTH / 2 + (i / rafterCount) * WIDTH, 5.06, 0.4],
        r: [0.16, 0, 0],
        s: [0.1, 0.14, 9.6],
      })
    }
    // Thresholds.
    for (let i = 0; i < ROW.bays; i++) {
      stone.push({ g: unitBox, p: [-WIDTH / 2 + BAY_W * (i + 0.5), 0.05, FRONT_LOCAL + 0.4], s: [BAY_W - 1.6, 0.1, 0.7] })
    }
    const roof: Part[] = [
      { g: unitBox, p: [0, 5.62, 0], r: [0.16, 0, 0], s: [WIDTH + 2.4, 0.16, 10.6] },
      { g: unitBox, p: [0, 6.4, -4.35], s: [WIDTH + 2.4, 0.18, 0.5] },
    ]
    const steel: Part[] = []
    // Downpipes on every second pier.
    for (let i = 0; i <= ROW.bays; i += 2) {
      steel.push({ g: unitCylinder, p: [-WIDTH / 2 + i * BAY_W, 2.4, FRONT_LOCAL + 0.12], s: [0.05, 4.6, 0.05] })
    }
    return {
      plaster: mergeParts(plaster),
      stone: mergeParts(stone),
      timber: mergeParts(timber),
      roof: mergeParts(roof),
      steel: mergeParts(steel),
    }
  }, [])

  return (
    <group position={[CENTER_X, 3, ROW.front - FRONT_LOCAL]}>
      {merged.plaster && <mesh geometry={merged.plaster} material={cel({ color: palette.plasterWarm })} castShadow receiveShadow />}
      {merged.stone && <mesh geometry={merged.stone} material={cel({ color: palette.stone })} castShadow receiveShadow />}
      {merged.timber && <mesh geometry={merged.timber} material={cel({ color: palette.timberDark })} castShadow />}
      {merged.roof && <mesh geometry={merged.roof} material={cel({ color: palette.roof })} castShadow />}
      {merged.steel && <mesh geometry={merged.steel} material={cel({ color: palette.steel })} />}

      {/* Row fascia. */}
      <mesh position={[0, 4.98, FRONT_LOCAL + 0.02]}>
        <planeGeometry args={[10.5, 0.62]} />
        <meshBasicMaterial map={makeFascia('The Atelier Row')} />
      </mesh>

      {BRAND.services.map((service, i) => {
        const x = -WIDTH / 2 + BAY_W * (i + 0.5)
        return (
          <group key={service.title}>
            <BayInterior x={x} index={i} />
            <BracketSign text={service.title} position={[x - BAY_W / 2 + 0.35, 3.6, FRONT_LOCAL - 0.6]} />
          </group>
        )
      })}
    </group>
  )
}
