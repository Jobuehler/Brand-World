import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { palette } from '../../core/palette'
import { cel } from '../../core/toon'
import { reflectionStreak } from '../../core/textures'
import { useWorld } from '../../core/store'
import { BASIN } from '../layout'

/** The lake below the quarter. Flat colour, a warm streak toward the sun. */
export function Lake() {
  const streakMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.skyHorizon),
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      }),
    [],
  )
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 85]}>
        <planeGeometry args={[280, 130]} />
        <meshBasicMaterial color={palette.water} />
      </mesh>
      {/* Cold light coming up off the lake: a broad pale band toward the west. */}
      <mesh rotation={[-Math.PI / 2, 0, 0.22]} position={[-45, -0.85, 78]} material={streakMat}>
        <planeGeometry args={[70, 9]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, -0.85, 66]} material={streakMat}>
        <planeGeometry args={[24, 2.2]} />
      </mesh>
    </group>
  )
}

/**
 * The shallow basin on the arrival level. Faked reflections: vertical
 * gradient quads beneath each nearby light, and slow-moving silhouettes.
 */
export function Basin() {
  const reducedMotion = useWorld((s) => s.reducedMotion)
  const fish = useRef<THREE.Group>(null)
  const [cx, , cz] = BASIN.center
  const w = BASIN.w
  const d = BASIN.d

  const silhouetteMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.ink).multiplyScalar(1.6), transparent: true, opacity: 0.55 }),
    [],
  )
  const streakTex = reflectionStreak(palette.lampGlow)

  useFrame(({ clock }) => {
    if (!fish.current || reducedMotion) return
    const t = clock.elapsedTime
    fish.current.children.forEach((child, i) => {
      const speed = 0.1 + i * 0.035
      const a = t * speed + (i * Math.PI * 2) / 3
      child.position.set(Math.cos(a) * (w * 0.32 - i * 0.7), 0, Math.sin(a * 0.9) * (d * 0.3))
      child.rotation.y = -a + Math.PI / 2
    })
  })

  return (
    <group position={[cx, 0, cz]}>
      {/* Stone rim. */}
      <mesh material={cel({ color: palette.stone })} position={[0, 0.22, -d / 2 - 0.2]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.9, 0.45, 0.45]} />
      </mesh>
      <mesh material={cel({ color: palette.stone })} position={[0, 0.22, d / 2 + 0.2]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.9, 0.45, 0.45]} />
      </mesh>
      <mesh material={cel({ color: palette.stone })} position={[-w / 2 - 0.2, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 0.45, d + 0.9]} />
      </mesh>
      <mesh material={cel({ color: palette.stone })} position={[w / 2 + 0.2, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 0.45, d + 0.9]} />
      </mesh>
      {/* Still water. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]}>
        <planeGeometry args={[w - 0.35, d - 0.35]} />
        <meshBasicMaterial color={new THREE.Color(palette.water).lerp(new THREE.Color(palette.skyHorizon), 0.22)} />
      </mesh>
      {/* Faked lamp reflections: vertical gradient quads laid into the surface. */}
      {[-w * 0.28, 0.5, w * 0.3].map((x, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.1, -d * 0.14 + i * 0.9]}>
          <planeGeometry args={[0.55, 3.1]} />
          <meshBasicMaterial map={streakTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      {/* Two or three slow-moving silhouettes within it. */}
      <group ref={fish} position={[0, 0.095, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} material={silhouetteMat}>
            <circleGeometry args={[0.28 - i * 0.05, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
