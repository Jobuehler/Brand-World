import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { cel } from '../../core/toon'

/** One InstancedMesh from a list of transforms, optionally tinted per instance. */

export interface InstanceItem {
  p: [number, number, number]
  r?: [number, number, number]
  s?: [number, number, number] | number
  color?: string
}

interface InstancedTintedProps {
  geometry: THREE.BufferGeometry
  items: InstanceItem[]
  color?: string
  bands?: number
  castShadow?: boolean
  receiveShadow?: boolean
}

const tmpObj = new THREE.Object3D()
const tmpColor = new THREE.Color()

export function InstancedTinted({
  geometry,
  items,
  color = '#ffffff',
  bands = 3,
  castShadow = false,
  receiveShadow = true,
}: InstancedTintedProps) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const material = useMemo(() => cel({ color, bands }), [color, bands])
  const hasTints = items.some((i) => i.color)

  useEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    items.forEach((item, i) => {
      tmpObj.position.set(...item.p)
      tmpObj.rotation.set(...(item.r ?? [0, 0, 0]))
      const s = item.s ?? 1
      if (typeof s === 'number') tmpObj.scale.setScalar(s)
      else tmpObj.scale.set(...s)
      tmpObj.updateMatrix()
      mesh.setMatrixAt(i, tmpObj.matrix)
      if (hasTints) mesh.setColorAt(i, tmpColor.set(item.color ?? '#ffffff'))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [items, hasTints])

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  )
}
