import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { palette } from '../core/palette'
import { radialGlow } from '../core/textures'
import { fridayRun, useWorld, wind } from '../core/store'
import { chime } from '../core/audio'
import { rand } from './props/Vegetation'

/**
 * WORLD EVENT: The Friday Run. Every 45 to 60 seconds the Bindery's
 * skylight comes alight and a warm sweep crosses the high terrace from west
 * to east with a soft two-note chime. The paper fibre drifts sideways in
 * its wake, then settles. Disabled under reduced motion.
 */

const SWEEP_SECONDS = 9
const PATH = { xFrom: -75, xTo: 78, y: 17, z: -20 }

export function Event() {
  const reducedMotion = useWorld((s) => s.reducedMotion)
  const soundOn = useWorld((s) => s.soundOn)
  const group = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.Mesh>(null)
  const state = useRef({ next: 14, t: -1 })
  const random = useMemo(() => rand(1349), [])

  const glowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: radialGlow(palette.keyLight),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const coreMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.keyLight).multiplyScalar(1.6),
        transparent: true,
        opacity: 0,
      }),
    [],
  )

  useFrame((_, dt) => {
    if (reducedMotion) {
      fridayRun.active = false
      return
    }
    const s = state.current
    if (s.t < 0) {
      s.next -= dt
      if (s.next <= 0) {
        s.t = 0
        fridayRun.active = true
        if (soundOn) chime()
      }
      return
    }
    s.t += dt
    const progress = Math.min(1, s.t / SWEEP_SECONDS)
    const x = PATH.xFrom + (PATH.xTo - PATH.xFrom) * progress
    if (group.current) {
      group.current.position.set(x, PATH.y + Math.sin(progress * Math.PI) * 1.4, PATH.z)
      group.current.visible = true
    }
    // Bright through the middle of the crossing.
    const strength = Math.sin(progress * Math.PI)
    glowMat.opacity = strength * 0.85
    coreMat.opacity = strength * 0.9
    // The particle field takes a gentle sideways push.
    wind.drift = Math.max(wind.drift, strength * 1.7)

    if (progress >= 1) {
      s.t = -1
      s.next = 45 + random() * 15
      fridayRun.active = false
      if (group.current) group.current.visible = false
    }
  })

  if (reducedMotion) return null

  return (
    <group ref={group} visible={false}>
      {/* The run itself: a warm mass of light crossing the sky. */}
      <sprite material={glowMat} scale={[16, 9, 1]} />
      <mesh ref={lightRef} material={coreMat} rotation={[0, 0, 0.06]}>
        <planeGeometry args={[6.5, 0.5]} />
      </mesh>
      <mesh material={coreMat} position={[-4, -0.5, 0]} rotation={[0, 0, 0.1]}>
        <planeGeometry args={[3.2, 0.22]} />
      </mesh>
    </group>
  )
}
