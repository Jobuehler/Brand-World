import * as THREE from 'three'
import { create } from 'zustand'

/** The four station tokens. Collecting all of them unlocks the Bindery. */
export type StationId = 'positioning' | 'colour' | 'voice' | 'services'

export const STATION_IDS: StationId[] = ['positioning', 'colour', 'voice', 'services']

export type PanelId = StationId | 'bindery' | 'charm' | null

interface WorldState {
  tokens: Record<StationId, boolean>
  prompt: string | null
  panel: PanelId
  bookOpen: boolean
  binderyOpened: boolean
  charmHeld: boolean
  hintDismissed: boolean
  inkOn: boolean
  gradeOn: boolean
  soundOn: boolean
  reducedMotion: boolean
  collect: (id: StationId) => void
  setPrompt: (p: string | null) => void
  setPanel: (p: PanelId) => void
  setBookOpen: (open: boolean) => void
  openBindery: () => void
  setCharmHeld: (held: boolean) => void
  dismissHint: () => void
  toggleInk: () => void
  toggleGrade: () => void
  setSoundOn: (on: boolean) => void
  setReducedMotion: (on: boolean) => void
}

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const useWorld = create<WorldState>()((set) => ({
  tokens: { positioning: false, colour: false, voice: false, services: false },
  prompt: null,
  panel: null,
  bookOpen: false,
  binderyOpened: false,
  charmHeld: false,
  hintDismissed: false,
  inkOn: true,
  gradeOn: true,
  soundOn: false,
  reducedMotion: prefersReducedMotion,
  collect: (id) => set((s) => ({ tokens: { ...s.tokens, [id]: true } })),
  setPrompt: (prompt) => set({ prompt }),
  setPanel: (panel) => set({ panel }),
  setBookOpen: (bookOpen) => set({ bookOpen }),
  openBindery: () => set({ binderyOpened: true }),
  setCharmHeld: (charmHeld) => set({ charmHeld }),
  dismissHint: () => set({ hintDismissed: true }),
  toggleInk: () => set((s) => ({ inkOn: !s.inkOn })),
  toggleGrade: () => set((s) => ({ gradeOn: !s.gradeOn })),
  setSoundOn: (soundOn) => set({ soundOn }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}))

export function collectedCount(tokens: Record<StationId, boolean>): number {
  return STATION_IDS.filter((id) => tokens[id]).length
}

export function allCollected(tokens: Record<StationId, boolean>): boolean {
  return STATION_IDS.every((id) => tokens[id])
}

/**
 * Mutable per-frame state, deliberately outside React so the world can read
 * it every frame without re-renders.
 */
export const playerPos = new THREE.Vector3(0, 1, 40)
export const playerVel = new THREE.Vector3()

/** Sideways particle drift, raised by the Friday Run, decays back to zero. */
export const wind = { drift: 0 }

/** Timestamp (clock seconds) when the current Friday Run began, or -1. */
export const fridayRun = { startedAt: -1, active: false }
