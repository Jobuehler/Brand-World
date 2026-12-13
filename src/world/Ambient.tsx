import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { palette } from '../core/palette'
import { useWorld, wind } from '../core/store'
import { LIGHT_POINTS } from './layout'
import { rand } from './props/Vegetation'

/**
 * Paper fibre: ~700 instanced motes drifting in the low light, catching it
 * only where they cross a lamp or the open sky. Dust in a working room,
 * not snow. Zero under reduced motion.
 */

const COUNT = 700
const AREA = { x: [-58, 62], y: [0.4, 14], z: [-44, 52] }

interface Mote {
  x: number
  y: number
  z: number
  fall: number
  swayAmp: number
  swayFreq: number
  tumble: number
  phase: number
}

const tmpObj = new THREE.Object3D()
const tmpColor = new THREE.Color()

export function Ambient() {
  const reducedMotion = useWorld((s) => s.reducedMotion)
  const mesh = useRef<THREE.InstancedMesh>(null)

  const motes = useMemo<Mote[]>(() => {
    const r = rand(97)
    return Array.from({ length: COUNT }, () => ({
      x: AREA.x[0] + r() * (AREA.x[1] - AREA.x[0]),
      y: AREA.y[0] + r() * (AREA.y[1] - AREA.y[0]),
      z: AREA.z[0] + r() * (AREA.z[1] - AREA.z[0]),
      fall: 0.06 + r() * 0.16,
      swayAmp: 0.15 + r() * 0.45,
      swayFreq: 0.3 + r() * 0.8,
      tumble: (r() - 0.5) * 2.4,
      phase: r() * Math.PI * 2,
    }))
  }, [])

  const geometry = useMemo(() => new THREE.PlaneGeometry(0.085, 0.03), [])
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: palette.paper,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  )

  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])

  useFrame(({ clock }, dt) => {
    const m = mesh.current
    if (!m || reducedMotion) return
    const t = clock.elapsedTime
    const drift = wind.drift
    for (let i = 0; i < COUNT; i++) {
      const mote = motes[i]
      mote.y -= mote.fall * dt
      mote.x += drift * dt * (0.6 + mote.swayAmp)
      if (mote.y < AREA.y[0]) mote.y = AREA.y[1]
      if (mote.x > AREA.x[1]) mote.x = AREA.x[0]
      const sway = Math.sin(t * mote.swayFreq + mote.phase) * mote.swayAmp
      tmpObj.position.set(mote.x + sway, mote.y, mote.z + sway * 0.4)
      tmpObj.rotation.set(t * mote.tumble + mote.phase, mote.phase + t * mote.tumble * 0.6, 0)
      tmpObj.scale.setScalar(1)
      tmpObj.updateMatrix()
      m.setMatrixAt(i, tmpObj.matrix)

      // Motes only catch the light near a lamp or high in the open sky.
      let lit = mote.y > 9 ? 0.5 : 0.12
      for (let l = 0; l < LIGHT_POINTS.length; l++) {
        const lp = LIGHT_POINTS[l]
        const dx = mote.x - lp[0]
        const dy = mote.y - lp[1]
        const dz = mote.z - lp[2]
        const d2 = dx * dx + dy * dy + dz * dz
        if (d2 < 30) {
          const near = 1 - Math.sqrt(d2) / 5.5
          if (near > lit) lit = near
        }
      }
      m.setColorAt(i, tmpColor.set(palette.lampGlow).multiplyScalar(0.35 + lit * 1.15))
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    // Wind settles after the Friday Run passes.
    wind.drift = Math.max(0, wind.drift - dt * 0.55)
  })

  if (reducedMotion) return null

  return <instancedMesh ref={mesh} args={[geometry, material, COUNT]} frustumCulled={false} />
}
