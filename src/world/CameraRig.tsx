import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { playerPos } from '../core/store'
import { SPAWN } from './layout'

/**
 * Third-person follow camera, mounted outside Physics so the quarter stays
 * framed even while Rapier is still waking up. Offset is toward the lake
 * (+Z) and above, looking inland past the compositor.
 */
export function CameraRig() {
  const { camera } = useThree()
  const ready = useRef(false)
  const pos = useRef(new THREE.Vector3(SPAWN[0], SPAWN[1] + 8, SPAWN[2] + 14))
  const look = useRef(new THREE.Vector3(SPAWN[0], SPAWN[1] + 1.4, SPAWN[2] - 3))
  const desired = useRef(new THREE.Vector3())
  const desiredLook = useRef(new THREE.Vector3())

  useFrame((_, dt) => {
    const feetY = Number.isFinite(playerPos.y) ? Math.max(playerPos.y, 0) : SPAWN[1]
    const x = Number.isFinite(playerPos.x) ? playerPos.x : SPAWN[0]
    const z = Number.isFinite(playerPos.z) ? playerPos.z : SPAWN[2]
    desired.current.set(x, feetY + 8.2, z + 14)
    desiredLook.current.set(x, feetY + 1.5, z - 3)
    if (!ready.current) {
      pos.current.copy(desired.current)
      look.current.copy(desiredLook.current)
      ready.current = true
    } else {
      const k = 1 - Math.exp(-dt * 3.6)
      pos.current.lerp(desired.current, k)
      look.current.lerp(desiredLook.current, k)
    }
    camera.position.copy(pos.current)
    camera.lookAt(look.current)
  })

  return null
}
