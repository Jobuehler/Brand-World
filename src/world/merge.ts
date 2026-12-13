import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Static geometry merging. A building is authored as parts sorted into
 * material buckets, then each bucket collapses into a single draw call.
 */

export interface Part {
  g: THREE.BufferGeometry
  p?: [number, number, number]
  r?: [number, number, number]
  s?: [number, number, number]
}

const tmpMatrix = new THREE.Matrix4()
const tmpPos = new THREE.Vector3()
const tmpQuat = new THREE.Quaternion()
const tmpEuler = new THREE.Euler()
const tmpScale = new THREE.Vector3()

export function mergeParts(parts: Part[]): THREE.BufferGeometry | null {
  if (parts.length === 0) return null
  const geos = parts.map(({ g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] }) => {
    const clone = g.index ? g.toNonIndexed() : g.clone()
    tmpPos.set(...p)
    tmpEuler.set(...r)
    tmpQuat.setFromEuler(tmpEuler)
    tmpScale.set(...s)
    tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
    clone.applyMatrix4(tmpMatrix)
    // Keep only the attributes every source geometry shares.
    for (const name of Object.keys(clone.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') clone.deleteAttribute(name)
    }
    return clone
  })
  return mergeGeometries(geos, false)
}
