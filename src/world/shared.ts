import * as THREE from 'three'

/** Shared unit geometries, reused and instanced across the whole world. */

export const unitBox = new THREE.BoxGeometry(1, 1, 1)
export const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, 10)
export const unitCylinder6 = new THREE.CylinderGeometry(1, 1, 1, 6)
export const unitCone = new THREE.ConeGeometry(1, 1, 8)
export const unitSphere = new THREE.SphereGeometry(1, 12, 10)
export const unitPlane = new THREE.PlaneGeometry(1, 1)
export const unitTorus = new THREE.TorusGeometry(1, 0.12, 8, 16)

/** Flat-shaded blob for canopies, shrubs and tufts. */
export const blobFlat = (() => {
  const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed()
  g.computeVertexNormals()
  return g
})()

export const blobFlatCoarse = (() => {
  const g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed()
  g.computeVertexNormals()
  return g
})()

/** Triangular gable prism: width w, gable height gh, depth d, base at y 0. */
export function gablePrism(w: number, gh: number, d: number): THREE.BufferGeometry {
  const hw = w / 2
  const hd = d / 2
  // Front tri, back tri, two roof slopes.
  const positions = new Float32Array([
    // front (+z)
    -hw, 0, hd, hw, 0, hd, 0, gh, hd,
    // back (-z)
    hw, 0, -hd, -hw, 0, -hd, 0, gh, -hd,
    // slope +x
    hw, 0, hd, hw, 0, -hd, 0, gh, -hd,
    hw, 0, hd, 0, gh, -hd, 0, gh, hd,
    // slope -x
    -hw, 0, -hd, -hw, 0, hd, 0, gh, hd,
    -hw, 0, -hd, 0, gh, hd, 0, gh, -hd,
  ])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const uv = new Float32Array((positions.length / 3) * 2)
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}
