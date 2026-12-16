import { useEffect, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { useMotionValueEvent, type MotionValue } from 'framer-motion'

type Props = {
  progressRef: MutableRefObject<number>
  progress: MotionValue<number>
  active: boolean
}

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

const BACKDROP_FRAG = /* glsl */ `
  uniform float uProgress;
  uniform float uAspect;
  varying vec2 vUv;

  float sstep(float a, float b, float x) {
    float t = clamp((x - a) / (b - a), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 uv = vUv;

    // Let the page canvas show through before and after the cobalt scenes.
    float darkIn = sstep(0.182, 0.190, uProgress);
    float whiteOut = sstep(0.935, 0.992, uProgress);
    float darkMix = darkIn * (1.0 - whiteOut);

    // Choreographed electric-cobalt glow centers per act:
    // Act 2 (0.185-0.335): Top-center descending cobalt crown wash behind rising hero phone
    vec2 pAct2 = vec2(0.48, 0.88);
    // Act 3 (0.335-0.560): Centered studio halo behind 3D stacked peeling card deck
    float deckPulse = sin(clamp((uProgress - 0.345) / 0.200, 0.0, 1.0) * 15.70796) * 0.035;
    vec2 pAct3 = vec2(0.50, 0.48 + deckPulse);
    // Act 4 (0.560-0.735): Sweeping horizontal cobalt beam synced with phone whips
    float whipSweep = clamp((uProgress - 0.560) / 0.175, 0.0, 1.0);
    vec2 pAct4 = vec2(mix(0.78, 0.24, whipSweep), 0.52);
    // Act 5 (0.735-0.855): Bottom-left diagonal spotlight behind typewriter & punchlines
    vec2 pAct5 = vec2(0.18, 0.18);
    // Act 6 (0.855-1.000): Symmetrical bottom-up rim glow behind Before/After phone
    vec2 pAct6 = vec2(0.50, 0.14);

    vec2 glowCenter = mix(pAct2, pAct3, sstep(0.320, 0.360, uProgress));
    glowCenter = mix(glowCenter, pAct4, sstep(0.545, 0.580, uProgress));
    glowCenter = mix(glowCenter, pAct5, sstep(0.720, 0.750, uProgress));
    glowCenter = mix(glowCenter, pAct6, sstep(0.840, 0.875, uProgress));

    float glowRadius = mix(0.88, 0.96, sstep(0.320, 0.360, uProgress));
    glowRadius = mix(glowRadius, 0.92, sstep(0.545, 0.580, uProgress));
    glowRadius = mix(glowRadius, 1.08, sstep(0.720, 0.750, uProgress));
    glowRadius = mix(glowRadius, 0.95, sstep(0.840, 0.875, uProgress));

    vec2 delta = (uv - glowCenter) * vec2(max(uAspect * 0.65, 0.85), 1.0);
    float d = length(delta);

    // Obsidian #030408 + electric cobalt (#0052ff / #0071e3 / #2997ff) — no purple/violet
    vec3 obsidian = vec3(0.012, 0.016, 0.031);
    vec3 cobaltDeep = vec3(0.0, 0.322, 1.0);
    vec3 cobaltBright = vec3(0.161, 0.592, 1.0);

    float outerGlow = smoothstep(glowRadius, 0.0, d);
    float innerCore = smoothstep(glowRadius * 0.46, 0.0, d);

    vec3 darkStage = mix(obsidian, cobaltDeep, outerGlow * 0.72);
    darkStage = mix(darkStage, cobaltBright, innerCore * 0.44);

    // Subtle 1-LSB film-grain dithering on dark frames to avoid 8-bit gradient banding
    float dither = (hash12(gl_FragCoord.xy) - 0.5) * (1.2 / 255.0);
    darkStage = clamp(darkStage + dither, 0.0, 1.0);

    gl_FragColor = vec4(darkStage * darkMix, darkMix);
  }
`

// Match the shader's fade and hold intervals so stationary gradients reuse the last frame.
function backdropProgress(v: number) {
  if (v <= 0.182 || v >= 0.992) return 0
  if (v >= 0.19 && v <= 0.32) return 0.19
  if (v >= 0.75 && v <= 0.84) return 0.75
  if (v >= 0.875 && v <= 0.935) return 0.875
  return v
}

export default function CraftScene3D({ progressRef, progress, active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)
  activeRef.current = active
  const renderTickRef = useRef<((force?: boolean) => void) | null>(null)
  useMotionValueEvent(progress, 'change', value => {
    // Read this event's value even when the parent's frame subscriber runs later.
    progressRef.current = Math.max(0, Math.min(1, value))
    renderTickRef.current?.()
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        depth: false,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    // Act 1 only calls clear(); before the first render() three's GL clear value is opaque black, which blacked out the white opener.
    renderer.setClearColor(0x000000, 0)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 10)

    const disposables: Array<{ dispose: () => void }> = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    const backdropGeo = track(new THREE.PlaneGeometry(2, 2))
    const backdropMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uProgress: { value: progressRef.current },
          uAspect: { value: window.innerWidth / Math.max(1, window.innerHeight) },
        },
        vertexShader: BACKDROP_VERT,
        fragmentShader: BACKDROP_FRAG,
        depthTest: false,
        depthWrite: false,
      }),
    )
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat)
    backdropMesh.frustumCulled = false
    scene.add(backdropMesh)

    const onResize = () => {
      const w = window.innerWidth
      const h = Math.max(1, window.innerHeight)
      // Only the soft gradient uses this buffer. The foreground is native DOM.
      const scale = Math.min(0.6, 960 / w, 720 / h)
      const width = Math.ceil(w * scale)
      const height = Math.ceil(h * scale)
      if (canvas.width !== width || canvas.height !== height) {
        renderer.setSize(width, height, false)
      }
      backdropMat.uniforms.uAspect.value = w / h
      renderTickRef.current?.(true)
    }
    window.addEventListener('resize', onResize)

    let raf = 0
    let lost = false
    let lastProgress = Number.NaN
    const renderFrame = () => {
      raf = 0
      if (lost) return
      lastProgress = backdropProgress(progressRef.current)
      if (!lastProgress) {
        renderer.clear()
        return
      }
      backdropMat.uniforms.uProgress.value = lastProgress
      renderer.render(scene, camera)
    }
    renderTickRef.current = (force = false) => {
      if (lost || (!activeRef.current && !force)) return
      if (!force && Math.abs(backdropProgress(progressRef.current) - lastProgress) <= 1e-4) return
      if (!raf) raf = requestAnimationFrame(renderFrame)
    }
    const onContextLost = (event: Event) => {
      event.preventDefault()
      lost = true
      cancelAnimationFrame(raf)
      raf = 0
      canvas.style.visibility = 'hidden'
    }
    const onContextRestored = () => {
      lost = false
      canvas.style.visibility = 'visible'
      renderTickRef.current?.(true)
    }
    canvas.addEventListener('webglcontextlost', onContextLost)
    canvas.addEventListener('webglcontextrestored', onContextRestored)
    onResize()

    return () => {
      cancelAnimationFrame(raf)
      renderTickRef.current = null
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      disposables.forEach((item) => item.dispose())
      renderer.dispose()
    }
  }, [progressRef])

  useEffect(() => {
    if (active) {
      renderTickRef.current?.()
    }
  }, [active])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
    />
  )
}
