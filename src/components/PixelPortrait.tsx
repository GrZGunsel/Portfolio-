import { useRef, useState } from 'react'

const imageWidth = 1216
const imageHeight = 1294
const columns = 112
const rows = Math.round(columns * imageHeight / imageWidth)
const ink = [20, 96, 174, 255]
const thresholds = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

function drawPortrait(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return false

  context.drawImage(image, 0, 0, columns, rows)
  const pixels = context.getImageData(0, 0, columns, rows)

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const index = (y * columns + x) * 4
      const [red, green, blue, alpha] = pixels.data.subarray(index, index + 4)
      if (!alpha) continue

      // Keep the lavender frames in color and dither the graphite clay to four ink values.
      const isLavender = blue > green + 8 && red > green + 6
      const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255
      const threshold = (thresholds[y % 4][x % 4] + 0.5) / 16
      const tone = Math.min(ink.length - 1, Math.floor(luminance * 3 + threshold))

      if (isLavender) {
        pixels.data[index] = Math.round(red / 24) * 24
        pixels.data[index + 1] = Math.round(green / 24) * 24
        pixels.data[index + 2] = Math.round(blue / 24) * 24
      } else {
        pixels.data[index] = ink[tone]
        pixels.data[index + 1] = ink[tone]
        pixels.data[index + 2] = ink[tone]
        if (tone === ink.length - 1) pixels.data[index + 3] = 0
      }
    }
  }

  context.putImageData(pixels, 0, 0)
  return true
}

export default function PixelPortrait() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  return (
    <div className="relative [mask-image:linear-gradient(to_bottom,#000_0%,#000_86%,transparent_100%)]">
      <img
        src="/assets/hero-clay-portrait-monochrome.png"
        width={imageWidth}
        height={imageHeight}
        alt="Pixel-dithered clay portrait of Kshitiz with translucent lavender glasses"
        fetchPriority="high"
        draggable={false}
        onLoad={event => {
          if (canvas.current) setReady(drawPortrait(event.currentTarget, canvas.current))
        }}
        className={`block h-auto w-full ${ready ? 'opacity-0' : ''}`}
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        width={columns}
        height={rows}
        className={`pointer-events-none absolute inset-0 size-full [image-rendering:pixelated] ${ready ? '' : 'invisible'}`}
      />
    </div>
  )
}
