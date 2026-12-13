import * as THREE from 'three'
import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { playerPos, useWorld } from './store'

/**
 * Proximity interaction registry. Stations and props register themselves;
 * one driver finds the nearest interactable in range each frame, surfaces
 * its prompt, and fires it on E or Enter.
 */

export interface Interactable {
  id: string
  position: THREE.Vector3
  radius: number
  label: string
  action: () => void
}

const registry = new Set<Interactable>()
let active: Interactable | null = null

export function useInteractable(entry: Interactable | null): void {
  useEffect(() => {
    if (!entry) return
    registry.add(entry)
    return () => {
      registry.delete(entry)
      if (active === entry) active = null
    }
  }, [entry])
}

export function makeInteractable(
  id: string,
  position: [number, number, number],
  radius: number,
  label: string,
  action: () => void,
): Interactable {
  return { id, position: new THREE.Vector3(...position), radius, label, action }
}

export function triggerActive(): boolean {
  if (!active) return false
  active.action()
  return true
}

/** Mounted once inside the Canvas. */
export function InteractionDriver(): null {
  const setPrompt = useWorld((s) => s.setPrompt)
  const lastLabel = useMemo(() => ({ value: null as string | null }), [])

  useFrame(() => {
    let best: Interactable | null = null
    let bestDist = Infinity
    for (const entry of registry) {
      const d = entry.position.distanceTo(playerPos)
      if (d < entry.radius && d < bestDist) {
        best = entry
        bestDist = d
      }
    }
    active = best
    const label = best ? best.label : null
    if (label !== lastLabel.value) {
      lastLabel.value = label
      setPrompt(label)
    }
  })

  return null
}
