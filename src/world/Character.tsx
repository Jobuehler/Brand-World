import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Outlines } from '@react-three/drei'
import { Ecctrl, type EcctrlHandle, type MovementInput } from 'ecctrl'
import { palette } from '../core/palette'
import { cel } from '../core/toon'
import { radialGlow } from '../core/textures'
import { playerPos, playerVel, useWorld } from '../core/store'
import { SPAWN } from './layout'

/**
 * The compositor. Roughly 1.7 m, head about a fifth of the height. Long
 * work coat in the darkest neutral, sleeves rolled, one narrow scarf in the
 * accent colour that streams when running, a canvas type bag at the hip
 * that lags half a beat behind every step. Built from primitives, animated
 * procedurally: no model files, no animation files.
 */

const CAPSULE_OFFSET = 0.8 // capsule centre height above ground
const COAT = palette.ink
const SKIN = '#D9B896'
const HAIR = '#241C16'
const BAG = palette.umber

function useKeyboardMovement(handleRef: React.RefObject<EcctrlHandle | null>) {
  useEffect(() => {
    const input: MovementInput = {
      forward: false,
      backward: false,
      leftward: false,
      rightward: false,
      run: false,
      jump: false,
    }
    const apply = () => {
      const ui = useWorld.getState()
      const blocked = ui.bookOpen || ui.panel !== null || !ui.hintDismissed
      handleRef.current?.setMovement(
        blocked ? { forward: false, backward: false, leftward: false, rightward: false, run: false, jump: false } : input,
      )
    }
    const setKey = (e: KeyboardEvent, down: boolean) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          input.forward = down
          break
        case 'KeyS':
        case 'ArrowDown':
          input.backward = down
          break
        case 'KeyA':
        case 'ArrowLeft':
          input.leftward = down
          break
        case 'KeyD':
        case 'ArrowRight':
          input.rightward = down
          break
        case 'ShiftLeft':
        case 'ShiftRight':
          input.run = down
          break
        case 'Space':
          input.jump = down
          e.preventDefault()
          break
        default:
          return
      }
      apply()
    }
    const onDown = (e: KeyboardEvent) => setKey(e, true)
    const onUp = (e: KeyboardEvent) => setKey(e, false)
    // Re-apply when UI opens or closes so movement freezes cleanly.
    const unsub = useWorld.subscribe(() => apply())
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      unsub()
    }
  }, [handleRef])
}

interface DustPuff {
  ttl: number
  pos: THREE.Vector3
  scale: number
}

function CompositorModel({ handleRef }: { handleRef: React.RefObject<EcctrlHandle | null> }) {
  const model = useRef<THREE.Group>(null)
  const rig = useRef<THREE.Group>(null)
  const legL = useRef<THREE.Group>(null)
  const legR = useRef<THREE.Group>(null)
  const armL = useRef<THREE.Group>(null)
  const armR = useRef<THREE.Group>(null)
  const bag = useRef<THREE.Group>(null)
  const scarf = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)

  const anim = useRef({
    phase: 0,
    speedNorm: 0,
    bagLag: 0,
    squash: 0,
    wasOnGround: true,
    yaw: 0,
  })

  const dust = useRef<DustPuff[]>(
    Array.from({ length: 4 }, () => ({ ttl: 0, pos: new THREE.Vector3(), scale: 1 })),
  )
  const dustRefs = useRef<(THREE.Sprite | null)[]>([null, null, null, null])
  const dustMats = useMemo(
    () =>
      Array.from({ length: 4 }, () => new THREE.SpriteMaterial({
        map: radialGlow(palette.parchment, 0.55),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })),
    [],
  )

  useFrame((state, dt) => {
    const handle = handleRef.current
    const a = anim.current
    const t = state.clock.elapsedTime

    let speed = 0
    let vertical = 0
    let onGround = true
    if (handle) {
      if (handle.currPos.y < -4) {
        handle.body.setTranslation({ x: SPAWN[0], y: SPAWN[1], z: SPAWN[2] }, true)
        handle.body.setLinvel({ x: 0, y: 0, z: 0 }, true)
      }
      playerPos.copy(handle.currPos)
      playerPos.y -= CAPSULE_OFFSET - 0.02
      playerVel.copy(handle.currLinVel)
      speed = Math.hypot(playerVel.x, playerVel.z)
      vertical = playerVel.y
      onGround = handle.isOnGround
      // Face the direction of travel, smoothly.
      if (speed > 0.4 && model.current) {
        const targetYaw = Math.atan2(playerVel.x, playerVel.z)
        let diff = targetYaw - a.yaw
        while (diff > Math.PI) diff -= Math.PI * 2
        while (diff < -Math.PI) diff += Math.PI * 2
        a.yaw += diff * Math.min(1, dt * 10)
        model.current.rotation.y = a.yaw
      }
    }

    const speedNorm = Math.min(1, speed / 5.2)
    a.speedNorm += (speedNorm - a.speedNorm) * Math.min(1, dt * 8)
    a.phase += dt * (1.4 + speed * 2.35)

    const walk = Math.min(1, speed / 1.2) // 0 idle, 1 moving
    const runAmt = Math.max(0, (speed - 3.1) / 2.2)

    // Landing squash and dust.
    if (onGround && !a.wasOnGround) {
      a.squash = 1
      const puffs = dust.current
      for (let i = 0; i < puffs.length; i++) {
        puffs[i].ttl = 0.4 + i * 0.06
        puffs[i].pos.set(
          playerPos.x + Math.cos(i * 1.7) * 0.25,
          playerPos.y + 0.08,
          playerPos.z + Math.sin(i * 2.3) * 0.25,
        )
        puffs[i].scale = 0.22 + (i % 2) * 0.12
      }
    }
    a.wasOnGround = onGround
    a.squash = Math.max(0, a.squash - dt * 4)

    if (rig.current) {
      // Breathing bob at idle, stride bob when moving, squash on landing.
      const breathe = Math.sin(t * 1.7) * 0.012 * (1 - walk)
      const strideBob = Math.abs(Math.sin(a.phase)) * 0.05 * walk
      let sy = 1 + breathe
      let sxz = 1
      if (!onGround) {
        // Stretch at the apex, anticipate with vertical speed.
        const stretch = THREE.MathUtils.clamp(Math.abs(vertical) * 0.03, 0, 0.12)
        sy = 1.02 + stretch
        sxz = 1 - stretch * 0.5
      }
      sy -= a.squash * 0.12
      sxz += a.squash * 0.09
      rig.current.scale.set(sxz, sy, sxz)
      rig.current.position.y = strideBob - a.squash * 0.06
      // Forward lean grows with speed.
      rig.current.rotation.x = a.speedNorm * 0.16 + runAmt * 0.12
    }

    const swing = Math.sin(a.phase)
    const legAmp = onGround ? 0.62 * walk : 0.3
    if (legL.current) legL.current.rotation.x = onGround ? swing * legAmp : 0.45
    if (legR.current) legR.current.rotation.x = onGround ? -swing * legAmp : -0.25
    if (armL.current) armL.current.rotation.x = -swing * 0.5 * walk + (1 - walk) * Math.sin(t * 1.7) * 0.05
    if (armR.current) armR.current.rotation.x = swing * 0.5 * walk + (1 - walk) * Math.sin(t * 1.7 + 1) * 0.05

    // The bag lags half a beat behind every step.
    if (bag.current) {
      const target = -Math.sin(a.phase - 1.2) * 0.22 * walk - a.speedNorm * 0.18
      a.bagLag += (target - a.bagLag) * Math.min(1, dt * 5)
      bag.current.rotation.x = a.bagLag
      bag.current.rotation.z = Math.sin(a.phase - 1.4) * 0.08 * walk
    }

    // The scarf sways at rest and streams when running.
    if (scarf.current) {
      scarf.current.rotation.x = -0.25 - a.speedNorm * 1.15 + Math.sin(t * 2.1) * 0.07 * (1 - a.speedNorm)
      scarf.current.children.forEach((seg, i) => {
        seg.rotation.x = Math.sin(t * 3.1 - i * 0.9) * 0.14 * (0.4 + a.speedNorm)
      })
    }
    if (head.current) {
      head.current.rotation.x = -a.speedNorm * 0.12
    }

    // Dust puffs.
    const puffs = dust.current
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i]
      const sprite = dustRefs.current[i]
      if (!sprite) continue
      if (p.ttl > 0) {
        p.ttl -= dt
        const life = Math.max(0, p.ttl / 0.45)
        sprite.visible = true
        // Dust stays where the landing happened, in world space.
        sprite.position.copy(p.pos)
        sprite.parent?.worldToLocal(sprite.position)
        const s = p.scale * (1.6 - life)
        sprite.scale.set(s, s * 0.7, 1)
        dustMats[i].opacity = life * 0.5
      } else {
        sprite.visible = false
      }
    }
  })

  const outline = <Outlines thickness={2.2} color={palette.ink} screenspace />

  return (
    <group position={[0, -CAPSULE_OFFSET, 0]}>
      <group ref={model}>
        <group ref={rig}>
          {/* Legs, swinging from the hips. */}
          <group ref={legL} position={[-0.11, 0.78, 0]}>
            <mesh material={cel({ color: COAT })} position={[0, -0.34, 0]} castShadow>
              <cylinderGeometry args={[0.055, 0.05, 0.68, 8]} />
            </mesh>
            <mesh material={cel({ color: palette.timberDark })} position={[0, -0.7, 0.03]} castShadow>
              <sphereGeometry args={[0.095, 10, 8]} />
              {outline}
            </mesh>
          </group>
          <group ref={legR} position={[0.11, 0.78, 0]}>
            <mesh material={cel({ color: COAT })} position={[0, -0.34, 0]} castShadow>
              <cylinderGeometry args={[0.055, 0.05, 0.68, 8]} />
            </mesh>
            <mesh material={cel({ color: palette.timberDark })} position={[0, -0.7, 0.03]} castShadow>
              <sphereGeometry args={[0.095, 10, 8]} />
              {outline}
            </mesh>
          </group>

          {/* The long work coat in the darkest neutral. */}
          <mesh material={cel({ color: COAT })} position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 0.62, 10]} />
            {outline}
          </mesh>
          <mesh material={cel({ color: COAT })} position={[0, 0.74, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.27, 0.28, 10]} />
            {outline}
          </mesh>

          {/* Arms: coat sleeves rolled, forearms bare, ink on the hands. */}
          <group ref={armL} position={[-0.24, 1.3, 0]}>
            <mesh material={cel({ color: COAT })} position={[0, -0.16, 0]} rotation={[0, 0, 0.14]} castShadow>
              <cylinderGeometry args={[0.05, 0.055, 0.32, 8]} />
            </mesh>
            <mesh material={cel({ color: SKIN })} position={[-0.045, -0.42, 0]} castShadow>
              <cylinderGeometry args={[0.038, 0.036, 0.24, 8]} />
            </mesh>
            <mesh material={cel({ color: palette.slate })} position={[-0.05, -0.58, 0]} castShadow>
              <sphereGeometry args={[0.055, 8, 7]} />
            </mesh>
          </group>
          <group ref={armR} position={[0.24, 1.3, 0]}>
            <mesh material={cel({ color: COAT })} position={[0, -0.16, 0]} rotation={[0, 0, -0.14]} castShadow>
              <cylinderGeometry args={[0.05, 0.055, 0.32, 8]} />
            </mesh>
            <mesh material={cel({ color: SKIN })} position={[0.045, -0.42, 0]} castShadow>
              <cylinderGeometry args={[0.038, 0.036, 0.24, 8]} />
            </mesh>
            <mesh material={cel({ color: palette.slate })} position={[0.05, -0.58, 0]} castShadow>
              <sphereGeometry args={[0.055, 8, 7]} />
            </mesh>
          </group>

          {/* Head, about a fifth of the height, with a simple flat face. */}
          <group ref={head} position={[0, 1.52, 0]}>
            <mesh material={cel({ color: SKIN })} castShadow>
              <sphereGeometry args={[0.17, 14, 12]} />
              {outline}
            </mesh>
            <mesh material={cel({ color: HAIR })} position={[0, 0.06, -0.03]}>
              <sphereGeometry args={[0.165, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            </mesh>
            <mesh material={cel({ color: palette.ink })} position={[-0.06, -0.01, 0.155]}>
              <sphereGeometry args={[0.016, 6, 6]} />
            </mesh>
            <mesh material={cel({ color: palette.ink })} position={[0.06, -0.01, 0.155]}>
              <sphereGeometry args={[0.016, 6, 6]} />
            </mesh>
          </group>

          {/* The narrow scarf: the one accent item, streaming when running. */}
          <mesh material={cel({ color: palette.accent })} position={[0, 1.38, 0]} rotation={[0.25, 0, 0]}>
            <torusGeometry args={[0.105, 0.032, 8, 14]} />
            {outline}
          </mesh>
          <group ref={scarf} position={[0, 1.36, -0.1]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} material={cel({ color: palette.accent })} position={[0.02 * i, -0.1 - i * 0.15, -0.02 * i]} castShadow>
                <boxGeometry args={[0.075, 0.17, 0.02]} />
              </mesh>
            ))}
          </group>

          {/* Canvas type bag at the hip. */}
          <group ref={bag} position={[0.26, 0.9, 0]}>
            <mesh material={cel({ color: BAG })} castShadow>
              <boxGeometry args={[0.11, 0.26, 0.22]} />
              {outline}
            </mesh>
            <mesh material={cel({ color: palette.metal, bands: 2 })} position={[0, 0.11, 0]}>
              <boxGeometry args={[0.12, 0.03, 0.05]} />
            </mesh>
          </group>
          {/* Strap across the coat. */}
          <mesh material={cel({ color: BAG })} position={[0.05, 1.14, 0]} rotation={[0, 0, 0.85]}>
            <boxGeometry args={[0.03, 0.62, 0.14]} />
          </mesh>
        </group>
      </group>

      {/* Landing dust. */}
      {dustMats.map((m, i) => (
        <sprite
          key={i}
          ref={(el) => {
            dustRefs.current[i] = el
          }}
          material={m}
          visible={false}
        />
      ))}
    </group>
  )
}

export function Character() {
  const handleRef = useRef<EcctrlHandle | null>(null)
  useKeyboardMovement(handleRef)

  useEffect(() => {
    // Screen-relative movement: the camera always looks north, so forward
    // is world -Z.
    const id = window.setInterval(() => {
      if (handleRef.current) {
        handleRef.current.setForwardDir(new THREE.Vector3(0, 0, -1))
        window.clearInterval(id)
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [])

  return (
    <Ecctrl
      ref={handleRef}
      position={SPAWN}
      maxWalkVel={3.1}
      maxRunVel={5.4}
      jumpVel={4.6}
      slopeMaxAngle={0.9}
    >
      <CompositorModel handleRef={handleRef} />
    </Ecctrl>
  )
}
