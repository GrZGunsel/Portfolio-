import {
  ACESFilmicToneMapping, ExtrudeGeometry, Group, LinearFilter, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, ShapeGeometry,
  SRGBColorSpace, Texture, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { easeInOutCubic, easeOutQuart } from '@/lib/motion'

function createStage(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 20)
  camera.position.z = 10
  let width = 0
  let height = 0

  function measure() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h || renderer.getContext().isContextLost()) return null
    if (w !== width || h !== height) {
      width = w
      height = h
      renderer.setSize(w, h, false)
      camera.left = -w / 2
      camera.right = w / 2
      camera.top = h / 2
      camera.bottom = -h / 2
      camera.updateProjectionMatrix()
    }
    return { width, height }
  }

  return { scene, measure, render: () => renderer.render(scene, camera), dispose: () => renderer.dispose() }
}

function screenTexture(image: HTMLImageElement) {
  const texture = new Texture(image)
  texture.colorSpace = SRGBColorSpace
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

/** Animate the screen as a single surface. The resting position matches object-contain. */
export function createScreenMotion(canvas: HTMLCanvasElement) {
  const stage = createStage(canvas)
  const geometry = new PlaneGeometry(1, 1)
  const material = new MeshBasicMaterial({ toneMapped: false })
  const plane = new Mesh(geometry, material)
  stage.scene.add(plane)

  let animation = 0
  let texture: Texture | null = null

  const stop = () => {
    cancelAnimationFrame(animation)
    texture?.dispose()
    texture = null
    material.map = null
  }

  function play(image: HTMLImageElement, direction: number, onStart: () => void, onEnd: () => void) {
    stop()
    texture = screenTexture(image)
    material.map = texture
    material.needsUpdate = true

    const start = performance.now()
    const aspect = image.naturalWidth / image.naturalHeight
    function draw(now: number) {
      const bounds = stage.measure()
      if (!bounds) {
        stop()
        onEnd()
        return
      }
      const { width: w, height: h } = bounds

      const progress = Math.min((now - start) / 680, 1)
      const remaining = (1 - progress) ** 3
      const fit = Math.min(w / aspect, h)
      const scale = 1 - .08 * remaining
      plane.scale.set(fit * aspect * scale, fit * scale, 1)
      plane.position.set(direction * w * .023 * remaining, -h * .02 * remaining, 0)
      plane.rotation.set(.07 * remaining, direction * -.16 * remaining, 0)
      stage.render()
      if (progress < 1) animation = requestAnimationFrame(draw)
      else {
        onEnd()
        stop()
      }
    }

    draw(start)
    if (texture) onStart()
  }

  return {
    play,
    stop,
    dispose() {
      stop()
      geometry.dispose()
      material.dispose()
      stage.dispose()
    },
  }
}


/** Device proportions in world units: the screen is 1 unit tall. */
type DeviceSpec = { screenW: number; screenH: number; bezel: number; screenR: number; bodyR: number; depth: number }
const PHONE: DeviceSpec = { screenW: 430 / 932, screenH: 1, bezel: .02, screenR: .062, bodyR: .08, depth: .045 }
const DISPLAY: DeviceSpec = { screenW: 1.6, screenH: 1, bezel: .028, screenR: .018, bodyR: .042, depth: .035 }

function roundedRect(width: number, height: number, radius: number) {
  const x = -width / 2
  const y = -height / 2
  const shape = new Shape()
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

/** A device: a metal body with the screenshot on a rounded screen, cropped to the screen's shape from the top. */
function createDevice(spec: DeviceSpec, image: HTMLImageElement, body: MeshStandardMaterial) {
  const group = new Group()
  const bodyGeometry = new ExtrudeGeometry(roundedRect(spec.screenW + spec.bezel * 2, spec.screenH + spec.bezel * 2, spec.bodyR), {
    depth: spec.depth, bevelEnabled: true, bevelThickness: .008, bevelSize: .006, bevelSegments: 5, curveSegments: 18,
  })
  bodyGeometry.translate(0, 0, -spec.depth)
  group.add(new Mesh(bodyGeometry, body))

  const screenGeometry = new ShapeGeometry(roundedRect(spec.screenW, spec.screenH, spec.screenR), 18)
  const position = screenGeometry.attributes.position
  const uv = screenGeometry.attributes.uv
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / spec.screenW + .5, position.getY(i) / spec.screenH + .5)

  const texture = screenTexture(image)
  const imageAspect = image.naturalWidth / image.naturalHeight
  const screenAspect = spec.screenW / spec.screenH
  // How much of the image's height fits on the screen; the rest can scroll into view.
  let visible = 1
  if (imageAspect < screenAspect) {
    visible = imageAspect / screenAspect
    texture.repeat.set(1, visible)
    texture.offset.set(0, 1 - visible)
  } else {
    const share = screenAspect / imageAspect
    texture.repeat.set(share, 1)
    texture.offset.set((1 - share) / 2, 0)
  }
  const screenMaterial = new MeshBasicMaterial({ map: texture, toneMapped: false })
  const screen = new Mesh(screenGeometry, screenMaterial)
  screen.position.z = .0095
  group.add(screen)

  return {
    group,
    scroll(amount: number) {
      if (visible >= 1) return
      const travel = Math.min(1 - visible, visible * .45)
      texture.offset.y = 1 - visible - travel * amount
    },
    dispose() {
      bodyGeometry.dispose()
      screenGeometry.dispose()
      screenMaterial.dispose()
      texture.dispose()
    },
  }
}

export const SCREEN_INTRO_MS = 5400

/**
 * A product-launch opener: the hero device rises from below and settles level, the two supporting
 * devices slide out from behind it and fan to the sides, then the camera drifts in and the hero screen scrolls.
 */
export function createScreenIntro(canvas: HTMLCanvasElement, images: [HTMLImageElement, HTMLImageElement, HTMLImageElement], onUnavailable: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.toneMapping = ACESFilmicToneMapping
  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, .04).texture
  room.dispose()
  scene.environment = environment
  const camera = new PerspectiveCamera(28, 1, .1, 60)

  const [leftImage, heroImage, rightImage] = images
  const phone = heroImage.naturalWidth / heroImage.naturalHeight < 1
  const spec = phone ? PHONE : DISPLAY
  const bodyMaterial = new MeshStandardMaterial({ color: 0x2a2a2e, metalness: .9, roughness: .3 })
  const left = createDevice(spec, leftImage, bodyMaterial)
  const hero = createDevice(spec, heroImage, bodyMaterial)
  const right = createDevice(spec, rightImage, bodyMaterial)
  const rig = new Group()
  rig.add(left.group, right.group, hero.group)
  scene.add(rig)

  const deviceW = spec.screenW + spec.bezel * 2
  const deviceH = spec.screenH + spec.bezel * 2
  const halfFov = Math.tan((camera.fov / 2) * Math.PI / 180)
  const start = performance.now()
  let frame = 0
  let width = 0
  let height = 0

  function draw(now: number) {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h || renderer.getContext().isContextLost()) {
      onUnavailable()
      return
    }
    if (w !== width || h !== height) {
      width = w
      height = h
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }

    const elapsed = now - start
    const narrow = w < 650
    const spread = phone ? (narrow ? .37 : .62) : (narrow ? .5 : 1.08)
    const sideScale = narrow ? .84 : .9
    const sideDepth = phone ? -.32 : -.5
    const sideTurn = phone ? .34 : .4

    // Fit the finished arrangement, with breathing room, whatever the canvas shape.
    const spanW = spread * 2 + deviceW * (narrow ? .7 : .95)
    const spanH = deviceH * 1.04
    const distance = Math.max(spanH / 2 / halfFov, spanW / 2 / (halfFov * camera.aspect)) + .08

    const rise = easeOutQuart((elapsed - 250) / 1500)
    const fan = easeOutQuart((elapsed - 1150) / 1500)
    const settle = easeInOutCubic((elapsed - 200) / 3200)
    const drift = easeInOutCubic((elapsed - 1800) / 3600)

    hero.group.position.set(0, -(1 - rise) * deviceH * 1.3, 0)
    hero.group.rotation.set((1 - rise) * .55, 0, 0)

    for (const [device, side] of [[left, -1], [right, 1]] as const) {
      device.group.visible = elapsed > 1100
      device.group.position.set(side * spread * fan, hero.group.position.y, sideDepth * fan - .06)
      device.group.rotation.set(hero.group.rotation.x, -side * sideTurn * fan, 0)
      device.group.scale.setScalar(1 - (1 - sideScale) * fan)
    }

    rig.rotation.set(.05 * (1 - settle), .22 * (1 - settle) - .04 * drift, 0)
    camera.position.set(0, .03, distance * (1 - .05 * drift))
    camera.lookAt(0, 0, 0)
    hero.scroll(easeInOutCubic((elapsed - 2700) / 2300))

    renderer.render(scene, camera)
    if (elapsed < SCREEN_INTRO_MS + 200) frame = requestAnimationFrame(draw)
  }

  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(draw)
  })
  observer.observe(canvas)
  draw(start)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    for (const device of [left, hero, right]) device.dispose()
    bodyMaterial.dispose()
    environment.dispose()
    pmrem.dispose()
    renderer.dispose()
  }
}
