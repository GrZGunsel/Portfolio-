import { hobbyCuts } from './introTiming'
import { makeHobbyProps } from './introProps'
import { useEffect, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'

type Props = {
  elapsedRef: MutableRefObject<number>
  docked: boolean
  onReady: (ready: boolean) => void
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3)
function makeParticleTexture() {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 32
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 16)
  g.addColorStop(0, 'rgba(255,255,255,0.95)')
  g.addColorStop(0.5, 'rgba(147,197,253,0.55)')
  g.addColorStop(1, 'rgba(147,197,253,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 32, 32)
  return new THREE.CanvasTexture(c)
}

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

const BACKDROP_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uDocked;
  uniform float uPortraitSplit;
  varying vec2 vUv;

  float sstep(float a, float b, float x) {
    float t = clamp((x - a) / (b - a), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  void main() {
    vec2 uv = vUv;
    vec3 white = vec3(1.0);
    vec3 pearlWarm = vec3(0.96, 0.98, 1.0);
    vec3 skyGlow = vec3(0.376, 0.647, 0.980);
    vec3 cobalt = vec3(0.05, 0.43, 0.99);
    vec3 jetBlack = vec3(0.008, 0.020, 0.047);
    vec3 sapphire = vec3(0.012, 0.055, 0.149);

    // Acts 0-1: White studio opening into sky -> cobalt aura across Intro & clay hobbies
    float openerWarm = smoothstep(0.95, 0.15, length(uv - vec2(0.85, 0.12))) * 0.35;
    vec3 act0Col = mix(white, pearlWarm, openerWarm);
    float cornerGlow = smoothstep(0.95, 0.1, length(uv - vec2(0.86, 0.10)))
                     + smoothstep(0.92, 0.14, length(uv - vec2(0.12, 0.12))) * 0.6;
    float auraMix = sstep(0.25, 1.3, uTime) * (1.0 - sstep(7.6, 8.05, uTime));
    vec3 auraTint = mix(skyGlow, cobalt, smoothstep(0.65, 0.05, length(uv - vec2(0.88, 0.08))));
    vec3 lightStage = mix(act0Col, auraTint, clamp(cornerGlow * 0.44, 0.0, 0.62) * auraMix);

    // Act 2 (7.80s - 10.30s): Responsive 50/50 split (left/right on md+, top/bottom on mobile)
    float splitIn = sstep(7.6, 8.0, uTime) * (1.0 - sstep(10.1, 10.5, uTime));
    float seam = mix(smoothstep(0.498, 0.502, uv.x), smoothstep(0.498, 0.502, 1.0 - uv.y), uPortraitSplit);
    float rightRim = smoothstep(0.75, 0.08, length(uv - vec2(0.88, 0.14)));
    vec3 darkRight = mix(jetBlack, cobalt * 0.55, rightRim * 0.45);
    vec3 leftLight = mix(vec3(0.96, 0.98, 1.0), skyGlow, smoothstep(0.85, 0.08, length(uv - vec2(0.10, 0.16))) * 0.35);
    vec3 splitCol = mix(leftLight, darkRight, seam);

    // Act 3 (10.30s - 11.95s): Deep sapphire center bloom for bracket snap
    float sapphireIn = sstep(10.1, 10.45, uTime) * (1.0 - sstep(11.75, 12.15, uTime));
    float centerBloom = smoothstep(0.85, 0.05, length((uv - vec2(0.5, 0.5)) * vec2(1.0, 1.4)));
    vec3 sapphireCol = mix(sapphire, vec3(0.043, 0.282, 0.710), centerBloom * 0.78);

    // Act 4 (11.95s - 14.00s): Radiant white canvas return matching Hero
    float finalReturn = sstep(11.75, 12.35, uTime);
    float endEdge = smoothstep(0.82, 0.1, length(uv - vec2(0.88, 0.85))) * 0.2 * (1.0 - sstep(12.8, 14.0, uTime));
    vec3 endCol = mix(white, skyGlow, endEdge);

    vec3 col = mix(lightStage, splitCol, splitIn);
    col = mix(col, sapphireCol, sapphireIn);
    col = mix(col, endCol, finalReturn);
    col = mix(col, white, clamp(uDocked, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`

export default function IntroScene3D({ elapsedRef, docked, onReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dockedRef = useRef(docked)
  dockedRef.current = docked

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      return
    }


    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.06

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 50)

    const disposables: Array<{ dispose: () => void }> = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    // Screen-space atmospheric backdrop shader
    const backdropGeo = track(new THREE.PlaneGeometry(2, 2))
    const backdropMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDocked: { value: 0 },
          uPortraitSplit: { value: window.innerWidth < 768 ? 1 : 0 },
        },
        vertexShader: BACKDROP_VERT,
        fragmentShader: BACKDROP_FRAG,
        depthTest: false,
        depthWrite: false,
      }),
    )
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat)
    backdropMesh.frustumCulled = false
    backdropMesh.renderOrder = -10
    scene.add(backdropMesh)

    scene.add(new THREE.HemisphereLight(0xfffaff, 0x9789cf, 1.9))
    const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.4)
    keyLight.position.set(-3, 5, 4)
    const rim = new THREE.DirectionalLight(0xabcaff, 3.1)
    rim.position.set(2, 3, -4)
    scene.add(keyLight, rim)
    const props = makeHobbyProps(track)
    scene.add(props.camera, props.pad)

    // Subtle bokeh depth particles
    const pCount = 48
    const pPositions = new Float32Array(pCount * 3)
    for (let i = 0; i < pCount; i++) {
      pPositions[i * 3] = ((i * 73) % 100 - 50) * 0.22
      pPositions[i * 3 + 1] = ((i * 41) % 100 - 50) * 0.14
      pPositions[i * 3 + 2] = -4.0 + ((i * 29) % 100) * 0.068
    }
    const pGeo = track(new THREE.BufferGeometry())
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3))
    const pTex = track(makeParticleTexture())
    const pMat = track(
      new THREE.PointsMaterial({
        size: 0.13,
        map: pTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    const particles = new THREE.Points(pGeo, pMat)
    scene.add(particles)

    let offstageX = 0
    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight)
      const width = window.innerWidth
      const height = window.innerHeight
      const portrait = height >= width
      camera.position.set(0, 0, portrait ? Math.max(9, 5 / camera.aspect) : Math.max(5, 9.6 / camera.aspect))
      const visibleWidth = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect
      offstageX = visibleWidth * (portrait ? 0.5 : 0.29) + 2
      camera.setViewOffset(width, height, portrait ? 0 : -0.21 * width, portrait ? -0.08 * height : 0, width, height)
      renderer.setSize(window.innerWidth, window.innerHeight, false)
      backdropMat.uniforms.uPortraitSplit.value = window.innerWidth < 768 ? 1 : 0
    }
    onReady(true)
    onResize()
    window.addEventListener('resize', onResize)

    let raf = 0
    const renderFrame = () => {
      const tSec = elapsedRef.current / 1000
      backdropMat.uniforms.uTime.value = tSec
      backdropMat.uniforms.uDocked.value += ((dockedRef.current ? 1 : 0) - backdropMat.uniforms.uDocked.value) * 0.14

      const photoAt = hobbyCuts[0] / 1000
      const gameAt = hobbyCuts[1] / 1000
      props.camera.visible = tSec > 3.38 && tSec < photoAt + 0.045
      props.pad.visible = tSec > gameAt - 0.12 && tSec < 7.85
      if (props.camera.visible) {
        const enter = easeOutCubic(smoothstep(3.38, 4.03, tSec))
        const push = smoothstep(4.28, photoAt + 0.08, tSec)
        props.camera.rotation.set(0.14 - push * 0.14, -1.18 * (1 - enter) + 0.33 * (1 - push), -0.12 * enter + push * 0.12)
        props.camera.position.set((1 - enter) * offstageX, (enter - 1) * 1.7, camera.position.z * 0.38 * push)
        props.animateCamera(tSec - photoAt)
      }
      if (props.pad.visible) {
        const enter = easeOutCubic(smoothstep(gameAt - 0.12, gameAt + 0.68, tSec))
        const exit = smoothstep(7.45, 7.85, tSec)
        const drift = tSec - gameAt
        props.pad.position.set(offstageX * (1 - enter + exit), Math.sin(drift * 4) * 0.095, enter * 0.28)
        props.pad.rotation.set(0.26 + 0.1 * Math.cos(drift * 5), 1.48 * (1 - enter) - 0.45 + drift * 0.42, 0.48 - 0.32 * enter - drift * 0.18 - exit)
        props.animatePad(tSec)
      }

      // Depth particles
      const pVis = smoothstep(0.8, 1.6, tSec) * (1 - smoothstep(11.75, 12.35, tSec))
      pMat.opacity = pVis * 0.28
      particles.rotation.y = tSec * 0.02

      renderer.render(scene, camera)
      raf = requestAnimationFrame(renderFrame)
    }

    raf = requestAnimationFrame(renderFrame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      disposables.forEach((item) => item.dispose())
      renderer.dispose()
    }
  }, [elapsedRef, onReady])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 size-full" />
}
