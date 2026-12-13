import { CuboidCollider, RigidBody } from '@react-three/rapier'

/**
 * Static world collision. Terraces, ramps, retaining walls, parapets,
 * building volumes and the larger props. Standalone colliders are fixed.
 */

type Box = {
  c: [number, number, number]
  h: [number, number, number]
  r?: [number, number, number]
}

const FLOORS: Box[] = [
  // Arrival level (top y 0).
  { c: [0, -1, 33], h: [36, 1, 19] },
  // Street level (top y 3), split around the grand stair opening.
  { c: [-32, 1, -1], h: [26, 2, 15] },
  { c: [0, 1, -5], h: [6, 2, 11] },
  { c: [34, 1, -1], h: [28, 2, 15] },
  // Terrace and backdrop hill (top y 6.8).
  { c: [4, 3.4, -31], h: [58, 3.4, 15] },
  // Landing at the top of the wall stair.
  { c: [-13, 5.9, -14.5], h: [2, 0.9, 1.5] },
]

const RAMPS: Box[] = [
  // Grand stairs, arrival to street.
  { c: [0, 1.5, 10], h: [6, 0.18, 4.35], r: [0.359, 0, 0] },
  // Wall stair, street to terrace, climbing westward.
  { c: [-8, 4.9, -14.5], h: [6.4, 0.18, 1.5], r: [0, 0, -0.306] },
]

const WALLS: Box[] = [
  // Lake parapet on the arrival level.
  { c: [0, 0.5, 51.8], h: [36, 0.55, 0.3] },
  // Street parapet above the arrival retaining wall.
  { c: [-32, 3.5, 13.7], h: [26, 0.55, 0.25] },
  { c: [34, 3.5, 13.7], h: [28, 0.55, 0.25] },
  // Terrace parapet, with the stair gap at x -15 to -11.
  { c: [-34.5, 7.3, -16.3], h: [19.5, 0.55, 0.25] },
  { c: [-9.5, 7.3, -16.3], h: [1.5, 0.55, 0.25] },
  // Hill edge east of the terrace.
  { c: [27, 7.3, -16.3], h: [35, 0.55, 0.25] },
  // World bounds.
  { c: [-36.3, 1.2, 33], h: [0.3, 2.5, 19] },
  { c: [36.3, 1.2, 33], h: [0.3, 2.5, 19] },
  { c: [-58.3, 5, -1], h: [0.3, 3.2, 15] },
  { c: [62.3, 5, -1], h: [0.3, 3.2, 15] },
  { c: [4, 8.8, -46.3], h: [58, 3, 0.3] },
  { c: [-54.3, 8.8, -31], h: [0.3, 3, 15] },
  { c: [62.3, 8.8, -31], h: [0.3, 3, 15] },
  // Retaining wall from street up to terrace, west stretch.
  { c: [-36, 4.9, -15.9], h: [22, 1.9, 0.2] },
]

const BASIN_RIM: Box[] = [
  { c: [11, 0.35, 28.8], h: [7.5, 0.35, 0.35] },
  { c: [11, 0.35, 37.2], h: [7.5, 0.35, 0.35] },
  { c: [3.8, 0.35, 33], h: [0.35, 0.35, 4.5] },
  { c: [18.2, 0.35, 33], h: [0.35, 0.35, 4.5] },
]

const BUILDINGS: Box[] = [
  { c: [-2, 5.9, -11], h: [5, 2.9, 4] }, // N1
  { c: [10, 5.9, -12], h: [4, 2.9, 3] }, // N2
  { c: [32, 5.9, -11.5], h: [14.7, 2.9, 3.6] }, // Atelier arcade (rear mass)
  { c: [56, 6, -5], h: [5.5, 3, 6.5] }, // Bindery
  { c: [-30, 5.5, 9.5], h: [4.5, 2.5, 3] }, // S1
  { c: [16, 5.3, 9.5], h: [4, 2.3, 3] }, // S2
  { c: [34, 5.6, 9.5], h: [5, 2.6, 3.25] }, // S3
  { c: [-26, 2.3, 20], h: [4.5, 2.3, 3.5] }, // A1
  { c: [27, 2.2, 19], h: [4, 2.2, 3] }, // A2
  { c: [18, 9.3, -26], h: [4.5, 2.5, 3.5] }, // B1
  { c: [40, 9.8, -30], h: [5.5, 3, 4] }, // B2
  { c: [-2, 9, -30], h: [3.5, 2.2, 3] }, // B3
]

const PROPS: Box[] = [
  // Ink cabinet.
  { c: [-4, 4.25, -6.1], h: [0.8, 1.3, 0.35] },
  // Reading stand.
  { c: [-34, 7.5, -32], h: [0.7, 0.7, 0.6] },
  // Proof room walls and lectern.
  { c: [10, 4.4, -6.5], h: [2.45, 1.4, 0.15] },
  { c: [7.66, 4.1, -5.1], h: [0.12, 1.1, 1.5] },
  { c: [12.34, 3.8, -5.1], h: [0.12, 0.8, 1.5] },
  { c: [10, 3.6, -5.5], h: [0.15, 0.65, 0.15] },
  // Hand cart near the Atelier Row.
  { c: [24, 3.6, -1], h: [1.1, 0.6, 0.6] },
  // Trees on walkable ground.
  { c: [-14, 1.5, 28], h: [0.2, 1.5, 0.2] },
  { c: [20, 1.5, 44], h: [0.2, 1.5, 0.2] },
  { c: [-30, 1.5, 44], h: [0.2, 1.5, 0.2] },
  { c: [32, 1.5, 30], h: [0.2, 1.5, 0.2] },
  { c: [-48, 4.5, 3], h: [0.2, 1.5, 0.2] },
  { c: [-22, 4.5, 11.5], h: [0.2, 1.5, 0.2] },
  { c: [50, 4.5, 10], h: [0.2, 1.5, 0.2] },
  { c: [-48, 8.3, -40], h: [0.2, 1.5, 0.2] },
  { c: [-20, 8.3, -40], h: [0.2, 1.5, 0.2] },
]

const ALL: Box[] = [...FLOORS, ...RAMPS, ...WALLS, ...BASIN_RIM, ...BUILDINGS, ...PROPS]

export function Colliders() {
  return (
    <RigidBody type="fixed" colliders={false}>
      {ALL.map((box, i) => (
        <CuboidCollider key={i} args={box.h} position={box.c} rotation={box.r ?? [0, 0, 0]} />
      ))}
    </RigidBody>
  )
}
