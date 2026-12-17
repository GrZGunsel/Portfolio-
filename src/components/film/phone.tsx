import type { ReactNode } from 'react'

/** The film's phone: a 300 × 620 frame around a 280 × 600 screen that shows a 430px-wide design. */
export const PHONE_W = 300
export const PHONE_H = 620
export const SCREEN_W = 280
export const SCREEN_H = 600
export const DESIGN_W = 430

/* ---------- Phone bezel wrapper ---------- */

export function PhoneBezel({ scale, children }: { scale: number; children: ReactNode }) {
  return (
    <div className="relative shrink-0" style={{ width: PHONE_W * scale, height: PHONE_H * scale }}>
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${scale})` }}
      >
        <div
          role="group"
          aria-label="Student portal mockup"
          className="absolute inset-0 rounded-[50px] bg-[#1d1d1f] p-[10px] shadow-[0_40px_100px_-24px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.14)]"
        >
          <div className="relative grid size-full overflow-hidden rounded-[40px] bg-white">
            {children}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-1/2 z-20 h-[24px] w-[82px] -translate-x-1/2 rounded-full bg-black"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
