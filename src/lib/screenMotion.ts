import {
  LinearFilter, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry,
  Scene, SRGBColorSpace, Texture, WebGLRenderer,
} from 'three'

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

const easeOut = (value: number) => 1 - (1 - Math.min(1, Math.max(0, value))) ** 3

/** Bring the hero screen forward, then reveal supporting screens in their own lanes. */
export function createScreenIntro(canvas: HTMLCanvasElement, images: [HTMLImageElement, HTMLImageElement, HTMLImageElement], onUnavailable: () => void) {
  const stage = createStage(canvas)
  const geometry = new PlaneGeometry(1, 1)
  const panels = images.map(image => {
    const texture = screenTexture(image)
    const material = new MeshBasicMaterial({ map: texture, toneMapped: false, transparent: true })
    const plane = new Mesh(geometry, material)
    stage.scene.add(plane)
    return { texture, plane, aspect: image.naturalWidth / image.naturalHeight }
  })
  const start = performance.now()
  let frame = 0

  function draw(now: number) {
    const bounds = stage.measure()
    if (!bounds) {
      onUnavailable()
      return
    }
    const { width, height } = bounds
    const elapsed = now - start
    const narrow = width < 650
    // Mobile has room for one readable full screen at a time. The last beat returns to the hero.
    const stages = [0, 1250, 2250, 3300]
    const mobileBeat = elapsed < stages[1] ? 0 : elapsed < stages[2] ? 1 : elapsed < stages[3] ? 2 : 3
    const mobilePanel = [1, 0, 2, 1][mobileBeat]

    panels.forEach(({ plane, aspect }, index) => {
      const side = index - 1
      const focal = side === 0
      const enter = narrow
        ? easeOut((elapsed - stages[mobileBeat]) / 480)
        : easeOut((elapsed - [510, 0, 810][index]) / 780)
      plane.visible = narrow ? index === mobilePanel : enter > 0
      const remaining = 1 - enter
      const availableWidth = width * (narrow ? .91 : focal ? .49 : .205)
      const availableHeight = height * (narrow || focal ? .9 : .74)
      const fit = Math.min(availableWidth / aspect, availableHeight)
      const scale = fit * (1 - .14 * remaining)
      const lane = narrow ? 0 : side * width * .37
      plane.scale.set(scale * aspect, scale, 1)
      plane.position.set(lane + side * width * .015 * remaining, -height * .065 * remaining, 0)
      plane.rotation.set(.13 * remaining, -.29 * (side || 1) * remaining, 0)
      plane.material.opacity = .2 + .8 * enter
    })

    stage.render()
    if (elapsed < 3900) frame = requestAnimationFrame(draw)
  }

  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    draw(performance.now())
  })
  observer.observe(canvas)
  draw(start)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    for (const { plane, texture } of panels) {
      texture.dispose()
      plane.material.dispose()
    }
    geometry.dispose()
    stage.dispose()
  }
}
