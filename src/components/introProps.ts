import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

type Track = <T extends { dispose: () => void }>(resource: T) => T

export function makeHobbyProps(track: Track) {
  const camera = new THREE.Group()
  const pad = new THREE.Group()
  const materials = new Map<number, THREE.MeshStandardMaterial>()
  const navy = 0x18192f
  const charcoal = 0x323451
  const ivory = 0xfff6e6
  const lavender = 0xa7a2ff
  const blue = 0x265fff
  const orange = 0xff582a

  function part(parent: THREE.Group, geometry: THREE.BufferGeometry, color: number, x: number, y: number, z: number) {
    if (!materials.has(color)) {
      materials.set(color, track(new THREE.MeshStandardMaterial({ color, roughness: 0.57 })))
    }
    const mesh = new THREE.Mesh(track(geometry), materials.get(color))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }

  function box(parent: THREE.Group, w: number, h: number, d: number, r: number, color: number, x: number, y: number, z: number) {
    return part(parent, new RoundedBoxGeometry(w, h, d, 4, r), color, x, y, z)
  }

  function disc(parent: THREE.Group, r: number, depth: number, color: number, x: number, y: number, z: number) {
    const mesh = part(parent, new THREE.CylinderGeometry(r, r, depth, 48), color, x, y, z)
    mesh.rotation.x = Math.PI / 2
    return mesh
  }

  // Instant camera with a telescoping barrel and a spring-loaded shutter.
  box(camera, 2.52, 1.58, 0.76, 0.26, ivory, 0, 0, 0)
  box(camera, 2.54, 0.92, 0.78, 0.19, lavender, 0, -0.093, 0)
  box(camera, 0.88, 0.39, 0.54, 0.14, ivory, 0, 0.8, 0)
  box(camera, 0.55, 0.2, 0.12, 0.055, navy, 0, 0.844, 0.24)
  box(camera, 0.4, 0.12, 0.06, 0.03, 0xdaf4ff, 0, 0.844, 0.305)
  const shutter = box(camera, 0.35, 0.2, 0.32, 0.08, orange, -0.84, 0.81, 0)
  box(camera, 0.43, 0.27, 0.12, 0.07, charcoal, 0.82, 0.535, 0.37)
  box(camera, 0.27, 0.14, 0.055, 0.04, 0x6b9ddb, 0.82, 0.535, 0.437)
  disc(camera, 0.11, 0.075, orange, -0.91, 0.1, 0.406)
  const lens = new THREE.Group()
  camera.add(lens)
  lens.position.y = -0.05
  disc(lens, 0.654, 0.22, charcoal, 0, 0, 0.43)
  disc(lens, 0.6, 0.28, navy, 0, 0, 0.59)
  part(lens, new THREE.TorusGeometry(0.527, 0.056, 12, 56), charcoal, 0, 0, 0.73)
  part(lens, new THREE.TorusGeometry(0.405, 0.024, 12, 56), lavender, 0, 0, 0.74)
  part(lens, new THREE.SphereGeometry(0.37, 32, 20), 0x1e295b, 0, 0, 0.74).scale.z = 0.34
  disc(lens, 0.08, 0.02, ivory, -0.14, 0.14, 0.85)
  disc(lens, 0.035, 0.015, 0x83bfff, -0.025, 0.21, 0.85)

  // Two rounded grips, thumb sticks, shoulder buttons and four independent keys.
  box(pad, 2.62, 1.18, 0.65, 0.32, ivory, 0, 0.17, 0)
  const sticks: THREE.Mesh[] = []
  for (const side of [-1, 1]) {
    const x = side * 0.99
    box(pad, 0.81, 1.64, 0.68, 0.335, ivory, x, -0.08, 0).rotation.z = side * 0.31
    box(pad, 0.6, 0.28, 0.42, 0.12, charcoal, side * 0.81, 0.72, -0.03)
    disc(pad, 0.226, 0.084, lavender, side * 0.415, -0.165, 0.34)
    sticks.push(disc(pad, 0.167, 0.155, navy, side * 0.415, -0.165, 0.44))
  }
  box(pad, 0.64, 0.36, 0.08, 0.04, lavender, 0, 0.475, 0.32)
  box(pad, 0.48, 0.15, 0.12, 0.054, navy, -0.86, 0.265, 0.36)
  box(pad, 0.15, 0.48, 0.125, 0.054, navy, -0.86, 0.265, 0.36)
  const keys = [orange, blue, 0x20be92, 0xffbc31].map((color, i) => {
    const angle = i * Math.PI / 2
    return disc(pad, 0.1, 0.155, color, 0.86 + 0.19 * Math.cos(angle), 0.265 + 0.19 * Math.sin(angle), 0.35)
  })

  function animateCamera(timeFromFlash: number) {
    const press = Math.exp(-Math.pow((timeFromFlash + 0.04) / 0.085, 2))
    shutter.position.y = 0.81 - press * 0.105
    lens.position.z = 0.04 * Math.sin(timeFromFlash * 6) - press * 0.07
  }

  function animatePad(seconds: number) {
    keys.forEach((key, i) => {
      key.position.z = 0.35 - 0.065 * Math.max(0, Math.sin(seconds * 13 - i * 1.57))
    })
    sticks.forEach((stick, i) => {
      stick.position.x = (i ? 0.415 : -0.415) + Math.sin(seconds * 9 + i) * 0.045
    })
  }

  return { camera, pad, animateCamera, animatePad }
}
