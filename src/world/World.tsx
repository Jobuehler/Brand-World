import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { palette, FOG_FAR, FOG_NEAR } from '../core/palette'
import { cel } from '../core/toon'
import { ridgeline, skyGradient } from '../core/textures'
import { playerPos } from '../core/store'
import { snap2, LAMPS, LEVELS } from './layout'
import { unitBox } from './shared'
import { InstancedTinted, type InstanceItem } from './props/Instanced'
import { Building, CableSpan, SmokeWisp } from './props/Structures'
import { Bench, Bollard, CrateStack, HandCart, LampPost, Planter, StandingSign } from './props/StreetFurniture'
import { Climber, HedgeRun, Tree, Tufts, type EdgeSegment } from './props/Vegetation'
import { CornerDrifts, DrainCovers, FadedMarkings, GuideLine, PavingField, Puddles } from './props/GroundDetail'
import { Basin, Lake } from './props/Water'
import { Charm } from './props/Charm'
import { ReadingTerrace } from './stations/ReadingTerrace'
import { InkCabinet } from './stations/InkCabinet'
import { ProofRoom } from './stations/ProofRoom'
import { AtelierRow } from './stations/AtelierRow'
import { Bindery } from './stations/Bindery'
import { BRAND } from '../brand.config'

/**
 * Golden hour, late Friday afternoon, an hour before the work ships.
 * One directional key from the west is the only shadow caster. The fill is
 * cold lake-blue from the east. Everything else is painted light.
 */
function Lighting() {
  const key = useRef<THREE.DirectionalLight>(null)
  const target = useMemo(() => new THREE.Object3D(), [])

  useFrame(() => {
    // The shadow camera follows the player, snapped to a 2 m grid so the
    // shadow map never shimmers.
    const sx = snap2(playerPos.x)
    const sz = snap2(playerPos.z)
    if (key.current) {
      key.current.position.set(sx - 58.7, 15.5, sz + 9)
      target.position.set(sx, 0, sz)
      target.updateMatrixWorld()
    }
  })

  return (
    <>
      <directionalLight
        ref={key}
        castShadow
        color={palette.keyLight}
        intensity={3.1}
        position={[-58.7, 15.5, 9]}
        target={target}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={2}
        shadow-camera-far={140}
        shadow-bias={-0.0004}
        shadow-normalBias={0.6}
      />
      <primitive object={target} />
      {/* Cold fill coming up off the lake, from the east quarter. */}
      <directionalLight color={palette.fillLight} intensity={0.55} position={[60, 18, 24]} />
      {/* Paper-toned ground bounce. */}
      <hemisphereLight args={[palette.skyZenith, palette.plasterWarm, 0.5]} />
    </>
  )
}

function Sky() {
  const domeMat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ map: skyGradient(), side: THREE.BackSide, depthWrite: false })
    m.fog = false
    return m
  }, [])
  const ridgeNear = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: ridgeline(1, '#' + new THREE.Color(palette.shadowTint).lerp(new THREE.Color(palette.fog), 0.45).getHexString()),
        transparent: true,
        depthWrite: false,
      }),
    [],
  )
  const ridgeFar = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: ridgeline(2, '#' + new THREE.Color(palette.fog).lerp(new THREE.Color(palette.skyZenith), 0.5).getHexString()),
        transparent: true,
        depthWrite: false,
      }),
    [],
  )
  return (
    <group>
      <mesh material={domeMat} renderOrder={-3}>
        <sphereGeometry args={[380, 24, 16]} />
      </mesh>
      {/* Two parallax ridgelines behind the rim. */}
      <mesh material={ridgeFar} position={[-20, 14, -110]} renderOrder={-2}>
        <planeGeometry args={[360, 60]} />
      </mesh>
      <mesh material={ridgeNear} position={[10, 11, -88]} renderOrder={-1}>
        <planeGeometry args={[300, 44]} />
      </mesh>
    </group>
  )
}

/** The three terraces. Their sides read as retaining walls. */
function Terrain() {
  const stairsA = useMemo<InstanceItem[]>(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        p: [0, ((i + 1) * 0.3) / 2, 14 - (i + 0.5) * 0.8],
        s: [12, (i + 1) * 0.3, 0.8] as [number, number, number],
        color: i % 3 === 0 ? palette.stone : palette.paving,
      })),
    [],
  )
  const stairsB = useMemo<InstanceItem[]>(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        p: [-2 - (i + 0.5) * 1.0, 3 + ((i + 1) * 0.31667) / 2, -14.5],
        s: [1.0, (i + 1) * 0.31667, 3] as [number, number, number],
        color: i % 4 === 0 ? palette.stoneDark : palette.stone,
      })),
    [],
  )
  const parapets = useMemo<InstanceItem[]>(
    () => [
      // Lake edge.
      { p: [0, 0.5, 51.8], s: [72, 1.0, 0.6], color: palette.stone },
      // Street edge above the arrival wall.
      { p: [-32, 3.5, 13.7], s: [52, 1.0, 0.5], color: palette.stone },
      { p: [34, 3.5, 13.7], s: [56, 1.0, 0.5], color: palette.stone },
      // Terrace parapet with the stair gap.
      { p: [-34.5, 7.3, -16.3], s: [39, 1.0, 0.5], color: palette.stone },
      { p: [-9.5, 7.3, -16.3], s: [3, 1.0, 0.5], color: palette.stone },
      { p: [27, 7.3, -16.3], s: [70, 1.0, 0.5], color: palette.stone },
      // Parapet caps.
      { p: [0, 1.04, 51.8], s: [72.4, 0.12, 0.75], color: palette.stoneDark },
      { p: [-34.5, 7.84, -16.3], s: [39.4, 0.12, 0.65], color: palette.stoneDark },
      // Buttresses on the big retaining walls.
      ...[-30, -14, 14, 30].map((x) => ({
        p: [x, 1.4, 14.3] as [number, number, number],
        s: [1.1, 2.8, 0.7] as [number, number, number],
        color: palette.stoneDark,
      })),
      ...[-50, -40, -30, -22].map((x) => ({
        p: [x, 4.8, -15.6] as [number, number, number],
        s: [1.1, 3.9, 0.7] as [number, number, number],
        color: palette.stoneDark,
      })),
    ],
    [],
  )

  return (
    <group>
      {/* Terrace slabs: tops are ground, sides are retaining walls. */}
      <mesh material={cel({ color: palette.paving })} position={[0, -1, 33]} receiveShadow>
        <boxGeometry args={[72, 2, 38]} />
      </mesh>
      <mesh material={cel({ color: palette.stone })} position={[2, 0.5, -1]} receiveShadow castShadow>
        <boxGeometry args={[120, 5, 30]} />
      </mesh>
      <mesh material={cel({ color: palette.stoneDark })} position={[4, 2.4, -31]} receiveShadow castShadow>
        <boxGeometry args={[116, 8.8, 30]} />
      </mesh>
      {/* Soil band on the backdrop hill. */}
      <mesh material={cel({ color: palette.soil })} position={[4, 6.75, -34]} receiveShadow>
        <boxGeometry args={[115.6, 0.12, 23]} />
      </mesh>
      <InstancedTinted geometry={unitBox} items={stairsA} castShadow />
      <InstancedTinted geometry={unitBox} items={stairsB} castShadow />
      <InstancedTinted geometry={unitBox} items={parapets} castShadow />
    </group>
  )
}

function Buildings() {
  return (
    <group>
      {/* North side of the street. */}
      <Building
        position={[-2, LEVELS.street, -11]}
        w={10}
        d={8}
        h={5}
        fascia="Ink & Stone"
        awning
        vent
        windows={[
          { x: -3.2, y: 1.7, lit: true, box: true },
          { x: 3.4, y: 1.7, lit: false, box: true },
          { x: -3.2, y: 3.9, lit: false, w: 0.85, h: 1.0 },
          { x: 3.4, y: 3.9, lit: true, w: 0.85, h: 1.0 },
        ]}
      />
      <Building
        position={[10, LEVELS.street, -12]}
        w={8}
        d={6}
        h={5.5}
        balcony
        sign="Proof Room"
        windows={[
          { x: -2.4, y: 1.8, lit: false, box: true },
          { x: 2.4, y: 4.2, lit: true, w: 0.85, h: 1.0 },
          { x: -2.4, y: 4.2, lit: false, w: 0.85, h: 1.0 },
        ]}
      />

      {/* South side, backs over the arrival level. */}
      <Building
        position={[-30, LEVELS.street, 9.5]}
        rotY={Math.PI}
        w={9}
        d={6}
        h={5}
        fascia="Paper Stores"
        awning
        windows={[
          { x: -2.8, y: 1.7, lit: true, box: true },
          { x: 2.8, y: 1.7, lit: false },
          { x: 0, y: 3.9, lit: false, w: 0.85, h: 1.0 },
        ]}
      />
      <Building
        position={[16, LEVELS.street, 9.5]}
        rotY={Math.PI}
        w={8}
        d={6}
        h={4.6}
        fascia="The Canteen"
        chimney
        awning
        windows={[
          { x: -2.4, y: 1.7, lit: true, box: true },
          { x: 2.4, y: 1.7, lit: true },
        ]}
      />
      <Building
        position={[34, LEVELS.street, 9.5]}
        rotY={Math.PI}
        w={10}
        d={6.5}
        h={5.2}
        fascia="Type Foundry"
        balcony
        vent
        windows={[
          { x: -3.4, y: 1.8, lit: false, box: true },
          { x: 3.4, y: 1.8, lit: true, box: true },
          { x: 0, y: 4.0, lit: false, w: 0.85, h: 1.0 },
        ]}
      />

      {/* Arrival level. */}
      <Building
        position={[-26, LEVELS.arrival, 20]}
        w={9}
        d={7}
        h={4.6}
        fascia="The Boat House"
        sign="Boats"
        windows={[
          { x: -2.8, y: 1.7, lit: true, box: true },
          { x: 2.8, y: 1.7, lit: false },
        ]}
      />
      <Building
        position={[27, LEVELS.arrival, 19]}
        w={8}
        d={6}
        h={4.4}
        awning
        sign="Landing"
        windows={[
          { x: -2.4, y: 1.7, lit: false, box: true },
          { x: 2.4, y: 1.7, lit: true },
        ]}
      />

      {/* Backdrop houses on the hill, dissolving into fog. */}
      <Building
        position={[18, LEVELS.terrace, -26]}
        w={9}
        d={7}
        h={5}
        windows={[{ x: -2.6, y: 1.8, lit: true }, { x: 2.6, y: 1.8, lit: false }]}
      />
      <Building
        position={[40, LEVELS.terrace, -30]}
        w={11}
        d={8}
        h={6}
        chimney
        windows={[{ x: -3.4, y: 2.0, lit: false }, { x: 3.4, y: 2.0, lit: true }, { x: 0, y: 4.4, lit: false, w: 0.8, h: 0.9 }]}
      />
      <Building
        position={[-2, LEVELS.terrace, -30]}
        w={7}
        d={6}
        h={4.5}
        vent
        windows={[{ x: -2, y: 1.7, lit: true }, { x: 2, y: 1.7, lit: false }]}
      />
    </group>
  )
}

function Furniture() {
  return (
    <group>
      {LAMPS.map((lamp, i) => (
        <LampPost key={i} position={lamp.pos} />
      ))}

      <Bench position={[0, LEVELS.arrival, 48.6]} rotY={Math.PI} />
      <Bench position={[-18, LEVELS.arrival, 49]} rotY={Math.PI} />
      <Bench position={[20, LEVELS.arrival, 37]} rotY={-Math.PI / 2} />
      <Bench position={[-14, LEVELS.street, 12.6]} rotY={Math.PI} />
      <Bench position={[44, LEVELS.street, 12.6]} rotY={Math.PI} />
      <Bench position={[-30, LEVELS.terrace, -20]} />
      <Bench position={[-44, LEVELS.terrace, -27]} rotY={0.9} />

      <Planter position={[-7.6, LEVELS.street, -5.6]} size="m" />
      <Planter position={[3.4, LEVELS.street, -6.0]} size="s" />
      <Planter position={[-36, LEVELS.street, 12.4]} size="l" rotY={0.1} />
      <Planter position={[8, LEVELS.street, 12.6]} size="m" />
      <Planter position={[52, LEVELS.street, -8]} size="l" rotY={1.2} />
      <Planter position={[-33, LEVELS.arrival, 16.6]} size="m" />
      <Planter position={[14, LEVELS.arrival, 46]} size="l" rotY={0.4} />
      <Planter position={[-4, LEVELS.arrival, 28]} size="s" />
      <Planter position={[-50, LEVELS.terrace, -20]} size="l" rotY={-0.3} />
      <Planter position={[-12, LEVELS.terrace, -24]} size="m" />

      <CrateStack position={[14, LEVELS.street, -4.8]} rotY={0.5} />
      <CrateStack position={[46.6, LEVELS.street, -4.4]} rotY={-0.3} tall />
      <CrateStack position={[-23.5, LEVELS.arrival, 16.8]} rotY={1.2} />
      <CrateStack position={[58, LEVELS.street, 2.2]} rotY={2.1} tall />

      {[-5, -2.5, 0, 2.5, 5].map((x) => (
        <Bollard key={x} position={[x, LEVELS.street, 5.2]} />
      ))}
      <Bollard position={[48, LEVELS.street, -10]} />
      <Bollard position={[48, LEVELS.street, 0]} />

      <StandingSign
        position={[4, LEVELS.arrival, 20]}
        rotY={0.25}
        text={BRAND.worldName}
        sub="The workshops are up the stair"
      />
      <StandingSign
        position={[-20, LEVELS.terrace, -24]}
        rotY={-0.5}
        text="The Reading Terrace"
        sub="The whole market is visible from here"
      />
      <StandingSign
        position={[47, LEVELS.street, -9.6]}
        rotY={-0.5}
        text="The Bindery"
        sub={`Opens when every ${BRAND.tokenSingular} is gathered`}
      />

      <HandCart position={[24, LEVELS.street, -1]} rotY={0.35} />
    </group>
  )
}

function Vegetation() {
  const tuftEdges = useMemo<EdgeSegment[]>(
    () => [
      { a: [-35, 0, 13.5], b: [-7, 0, 13.5] },
      { a: [7, 0, 13.5], b: [35, 0, 13.5] },
      { a: [-35, 0, 51.2], b: [35, 0, 51.2] },
      { a: [3.6, 0, 29], b: [3.6, 0, 37] },
      { a: [18.4, 0, 29.2], b: [18.4, 0, 37] },
      { a: [4, 0, 28.4], b: [18, 0, 28.4] },
      { a: [-57, 3, 13.3], b: [-7, 3, 13.3] },
      { a: [7, 3, 13.3], b: [61, 3, 13.3] },
      { a: [-57, 3, -15.5], b: [-15, 3, -15.5] },
      { a: [-7, 3, -6.8], b: [3, 3, -6.8] },
      { a: [18, 3, -5.7], b: [46, 3, -5.7] },
      { a: [-34, 3, 6.3], b: [-25, 3, 6.3] },
      { a: [12, 3, 6.4], b: [39, 3, 6.4] },
      { a: [-53, 6.8, -16.8], b: [-16, 6.8, -16.8] },
      { a: [-52, 6.8, -41], b: [-12, 6.8, -41] },
      { a: [-6.2, 0.2, 7.5], b: [-6.2, 0.2, 14], density: 3 },
      { a: [6.2, 0.2, 7.5], b: [6.2, 0.2, 14], density: 3 },
      { a: [-14, 3, -12.9], b: [-2, 3, -12.9] },
      { a: [50, 3, -11], b: [50, 3, 1] },
    ],
    [],
  )

  return (
    <group>
      <Tree position={[-14, LEVELS.arrival, 28]} species="a" seed={2} />
      <Tree position={[20, LEVELS.arrival, 44]} species="b" seed={3} scale={1.15} />
      <Tree position={[-30, LEVELS.arrival, 44]} species="b" seed={4} />
      <Tree position={[32, LEVELS.arrival, 30]} species="a" seed={5} scale={0.9} />
      <Tree position={[-48, LEVELS.street, 3]} species="b" seed={6} scale={1.2} />
      <Tree position={[-22, LEVELS.street, 11.5]} species="b" seed={7} scale={0.85} />
      <Tree position={[50, LEVELS.street, 10]} species="a" seed={8} />
      <Tree position={[-48, LEVELS.terrace, -40]} species="b" seed={9} scale={1.3} />
      <Tree position={[-20, LEVELS.terrace, -40]} species="a" seed={10} scale={1.1} />
      <Tree position={[8, LEVELS.terrace, -38]} species="b" seed={11} />
      <Tree position={[28, LEVELS.terrace, -40]} species="a" seed={12} scale={1.2} />
      <Tree position={[52, LEVELS.terrace, -35]} species="b" seed={13} scale={0.95} />

      <HedgeRun from={[-52, LEVELS.terrace, -42]} to={[-12, LEVELS.terrace, -42]} seed={2} />
      <HedgeRun from={[-6, LEVELS.terrace, -19]} to={[14, LEVELS.terrace, -19]} seed={3} />
      <HedgeRun from={[-34, LEVELS.arrival, 18]} to={[-34, LEVELS.arrival, 30]} seed={4} />
      <HedgeRun from={[34, LEVELS.arrival, 24]} to={[34, LEVELS.arrival, 40]} seed={5} />

      <Climber position={[-7.15, LEVELS.street, -6.9]} height={4.6} seed={2} />
      <Climber position={[17.8, LEVELS.street, -6.2]} height={4.2} seed={3} />
      <Climber position={[-21.9, LEVELS.arrival, 23.4]} height={3.8} seed={4} />

      <Tufts edges={tuftEdges} />
    </group>
  )
}

function GroundDetail() {
  return (
    <group>
      <PavingField origin={[-56, -14]} w={116} d={18} y={LEVELS.street} seed={7} />
      <PavingField origin={[-34, 15]} w={68} d={35} y={LEVELS.arrival} seed={8} coverage={0.7} />
      <PavingField origin={[-52, -44]} w={44} d={26} y={LEVELS.terrace} seed={9} coverage={0.62} />

      <GuideLine points={[[0, 20], [0, 14.3]]} y={LEVELS.arrival} />
      <GuideLine points={[[0, 5.8], [0, -2], [32, -2], [49.5, -4.8]]} y={LEVELS.street} />
      <GuideLine points={[[0, -2], [-4, -2], [-4, -5.2]]} y={LEVELS.street} />
      <GuideLine points={[[10, -2], [10, -3.6]]} y={LEVELS.street} />
      <GuideLine points={[[-2, -2], [-8, -2], [-8, -12.8]]} y={LEVELS.street} />
      <GuideLine points={[[-13, -17], [-13, -22], [-34, -31]]} y={LEVELS.terrace} />

      <Puddles
        spots={[
          { p: [-20, LEVELS.street, 1], s: 1.1 },
          { p: [8, LEVELS.street, -3.5], s: 0.8 },
          { p: [38, LEVELS.street, 1.5], s: 1.3 },
          { p: [-8, LEVELS.arrival, 30], s: 1.5 },
          { p: [22, LEVELS.arrival, 26], s: 0.9 },
          { p: [-40, LEVELS.terrace, -26], s: 1.0 },
        ]}
      />
      <DrainCovers
        spots={[
          [-6, LEVELS.street, 0],
          [12, LEVELS.street, 1.5],
          [30, LEVELS.street, 0.5],
          [-2, LEVELS.arrival, 24],
          [44, LEVELS.street, -4],
        ]}
      />
      <FadedMarkings position={[30, LEVELS.street, -2.5]} rotY={0.1} />
      <CornerDrifts
        spots={[
          [-7.6, LEVELS.street, -6.7],
          [3.7, LEVELS.street, -6.6],
          [17.9, LEVELS.street, -5.5],
          [49, LEVELS.street, -9.3],
          [-25.8, LEVELS.arrival, 16.4],
          [29, LEVELS.street, 6.2],
          [7.6, LEVELS.street, -3],
        ]}
      />
    </group>
  )
}

export function World() {
  return (
    <group>
      <fog attach="fog" args={[palette.fog, FOG_NEAR, FOG_FAR]} />
      <Lighting />
      <Sky />
      <Terrain />
      <Lake />
      <Basin />
      <Buildings />
      <Furniture />
      <Vegetation />
      <GroundDetail />

      {/* Air and life. */}
      <CableSpan from={[-28, 9, 6.3]} to={[-28, 9.5, -15.8]} banner={BRAND.tagline} />
      <CableSpan from={[13, 8.2, 6.4]} to={[11, 8.9, -8.8]} />
      <CableSpan from={[34, 8.4, 6.3]} to={[34, 8, -5.8]} banner={BRAND.worldName} />
      <SmokeWisp position={[13.8, 11.6, 10.3]} />

      {/* The five stations and the charm. */}
      <ReadingTerrace />
      <InkCabinet />
      <ProofRoom />
      <AtelierRow />
      <Bindery />
      <Charm />
    </group>
  )
}
