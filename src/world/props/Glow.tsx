import * as THREE from 'three'
import { useMemo } from 'react'
import { radialGlow } from '../../core/textures'

/** Billboarded glow sprite: the painted halo of every fake light source. */
export function GlowSprite({
  position,
  color,
  size = 1.6,
  opacity = 0.85,
}: {
  position: [number, number, number]
  color: string
  size?: number
  opacity?: number
}) {
  const material = useMemo(() => {
    const m = new THREE.SpriteMaterial({
      map: radialGlow(color),
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return m
  }, [color, opacity])
  return <sprite position={position} scale={[size, size, 1]} material={material} />
}
