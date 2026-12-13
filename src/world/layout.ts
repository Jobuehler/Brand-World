/**
 * The Slow Press: a terraced lakeside hillside, three levels joined by wide
 * shallow stone stairs. All world coordinates live here so terrain, props,
 * colliders and stations agree.
 *
 * Axes: +X east, -X west (the key light comes from the west), +Z toward the
 * lake (south, downhill), -Z uphill.
 */

export const LEVELS = {
  arrival: 0,
  street: 3,
  terrace: 6.8,
} as const

/** Arrival level at the water. */
export const ARRIVAL = { x: [-36, 36], z: [14, 52] } as const
/** Middle workshop street. */
export const STREET = { x: [-58, 62], z: [-16, 14] } as const
/** High reading terrace, west end, open to the sky. */
export const TERRACE = { x: [-54, -8], z: [-46, -16] } as const
/** Non-walkable-looking backdrop hill east of the terrace (still solid). */
export const HILL = { x: [-8, 62], z: [-46, -16] } as const

/** Grand stairs, arrival to street. */
export const STAIRS_A = { x: [-6, 6], z: [6, 14], drop: LEVELS.street - LEVELS.arrival } as const
/** Wall stair, street to terrace, climbing westward along the retaining wall. */
export const STAIRS_B = { x: [-14, -2], z: [-16, -13], rise: LEVELS.terrace - LEVELS.street } as const

export const BASIN = { center: [11, 0, 33] as const, w: 14, d: 8 }

export const CHARM_POS: [number, number, number] = [-8, 1.18, 50.9]

export const SPAWN: [number, number, number] = [0, 1.6, 42]

/** Station anchor points. */
export const STATIONS = {
  readingStand: [-34, LEVELS.terrace, -32] as [number, number, number],
  inkCabinet: [-4, LEVELS.street, -6.1] as [number, number, number],
  proofRoom: [10, LEVELS.street, -4.5] as [number, number, number],
  atelierRow: { xStart: 18, xEnd: 46, front: -6, bays: 5 },
  bindery: { center: [56, LEVELS.street, -5] as [number, number, number], door: [49.8, LEVELS.street, -5] as [number, number, number] },
} as const

export interface LampSpot {
  pos: [number, number, number]
}

/** Light posts at ~6 m rhythm along every path. */
export const LAMPS: LampSpot[] = [
  // Street, alternating sides of the road axis (z about -2).
  ...[-52, -40, -28, -16, -10, 2, 14, 26, 38, 46].map((x, i) => ({
    pos: [x, LEVELS.street, i % 2 === 0 ? 1.8 : -4.6] as [number, number, number],
  })),
  // Arrival promenade.
  ...[-30, -18, -6, 6, 20, 30].map((x, i) => ({
    pos: [x, LEVELS.arrival, i % 2 === 0 ? 46 : 40] as [number, number, number],
  })),
  // Terrace parapet line.
  ...[-48, -36, -24, -14].map((x) => ({
    pos: [x, LEVELS.terrace, -19] as [number, number, number],
  })),
  // Stair mouths.
  { pos: [-8, LEVELS.arrival, 16] },
  { pos: [8, LEVELS.arrival, 16] },
]

/** Light source points used to key particle brightness. */
export const LIGHT_POINTS: [number, number, number][] = [
  ...LAMPS.map((l) => [l.pos[0], l.pos[1] + 3.2, l.pos[2]] as [number, number, number]),
  [STATIONS.bindery.center[0] - 6, LEVELS.street + 4.5, STATIONS.bindery.center[2]],
  [10, LEVELS.street + 3.4, -4.5],
]

export function snap2(v: number): number {
  return Math.round(v / 2) * 2
}
