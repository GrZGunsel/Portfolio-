import type { RefObject } from 'react'
import { AttendanceRing, Badge, C, CardHead, kpiCards, Legend, Row, schedule, TextButton, tones, Total, week } from './portalScreens'

/* ---------- Act 3: Education Portal Card Deck Contents ---------- */

export function ClassesCardContent({
  barRefs,
}: {
  barRefs?: { current: Array<HTMLSpanElement | null> }
}) {
  return (
    <div className="flex flex-col gap-3">
      <CardHead title="Classes this week" sub="Attendance · Sunday to Friday">
        <Badge tone="green">On track</Badge>
      </CardHead>
      <Total value="23 of 24" label="classes attended" />
      <div className="relative h-[168px] w-full">
        {[36, 76, 116].map((t) => (
          <span
            key={t}
            className="absolute inset-x-0 border-t border-dashed border-[#e9eaec]"
            style={{ top: t }}
          />
        ))}
        <span className="absolute inset-x-0 top-[146px] border-t border-[#dee0e3]" />
        <div className="absolute inset-x-0 top-[24px] bottom-[22px] grid grid-cols-6 items-end gap-3 px-2">
          {week.map(([day, attended, held], i) => (
            <div key={day} className="flex h-full flex-col items-center justify-end">
              <span
                ref={(el) => {
                  if (barRefs) barRefs.current[i] = el
                }}
                className="w-full max-w-[30px] origin-bottom rounded-t-[6px]"
                style={{ height: `${Math.round((attended / 5) * 100)}%`, background: attended < held ? C.amber : i === 3 ? C.navy : C.info }}
              />
            </div>
          ))}
        </div>
        <div
          className="absolute inset-x-0 bottom-0 grid grid-cols-6 gap-3 px-2 text-center text-[12px]"
          style={{ color: C.ter }}
        >
          {week.map(([day]) => (
            <span key={day} className="truncate">
              {day}
            </span>
          ))}
        </div>
        <div className="absolute top-1 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-[6px] border border-[#e9eaec] bg-white px-2.5 py-1 shadow-[0_4px_12px_#00000014]">
          <span className="size-2 rounded-[2px]" style={{ background: C.navy }} />
          <span className="text-[12px] font-medium">Wed ·</span>
          <span className="text-[12px] font-semibold tabular-nums">5 of 5 classes</span>
        </div>
      </div>
    </div>
  )
}

export function KpiPairCardContent() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {kpiCards.map(([Icon, value, label, foot, tone]) => (
        <div
          key={label}
          className="flex flex-col gap-2.5 rounded-[12px] border border-[#0b2a7a14] bg-[#fafbfd] p-3"
        >
          <div className="flex items-start gap-2.5">
            <span
              className="grid size-8 shrink-0 place-items-center rounded-full"
              style={{ background: tones[tone][0], color: tones[tone][2] }}
            >
              <Icon size={15} strokeWidth={2} />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-[18px] leading-6 font-semibold tracking-[-0.18px] tabular-nums">
                {value}
              </span>
              <span className="text-[12px] leading-4" style={{ color: C.sub }}>
                {label}
              </span>
            </div>
          </div>
          <span className="text-[12px] leading-4 font-medium" style={{ color: C.sub }}>
            {foot}
          </span>
        </div>
      ))}
    </div>
  )
}

export function ProgressCardContent({
  doneRef,
  pendingRef,
}: {
  doneRef?: RefObject<HTMLSpanElement | null>
  pendingRef?: RefObject<HTMLSpanElement | null>
}) {
  return (
    <div className="flex flex-col gap-4">
      <CardHead title="Assignment progress" sub="Semester 3 · 14 assignments">
        <TextButton>View all</TextButton>
      </CardHead>
      <Total value="12 of 14" label="submitted" />
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full">
        <span
          ref={doneRef}
          className="h-full w-[86%] origin-left"
          style={{ background: C.green }}
        />
        <span
          ref={pendingRef}
          className="h-full w-[14%] origin-left"
          style={{ background: C.amber }}
        />
      </div>
      <div className="flex flex-col gap-2.5">
        <Legend color={C.green} label="Submitted" value="12" />
        <Legend color={C.amber} label="Still to submit" value="2" />
      </div>
    </div>
  )
}

export function AttendanceCardContent({
  ringRef,
}: {
  ringRef?: RefObject<HTMLDivElement | null>
}) {
  return (
    <div className="flex flex-col gap-4">
      <CardHead title="Attendance" sub="Semester 3 · 50 classes">
        <Badge tone="green">Above 80%</Badge>
      </CardHead>
      <div className="flex items-center gap-5">
        <AttendanceRing ringRef={ringRef} />
        <div className="flex flex-1 flex-col gap-2.5">
          <Legend color={C.green} label="Present" value="47" />
          <Legend color={C.amber} label="Late" value="2" />
          <Legend color={C.red} label="Absent" value="1" />
          <span className="text-[12px] leading-4" style={{ color: C.ter }}>
            80% needed to sit the exam
          </span>
        </div>
      </div>
    </div>
  )
}

export function ScheduleCardContent() {
  return (
    <div className="flex flex-col gap-1">
      <CardHead title="Today’s schedule" sub="Thursday · 4 sessions" />
      {schedule.map(([title, sub, badge, tone]) => (
        <Row key={title} title={title} sub={sub}>
          <Badge tone={tone}>{badge}</Badge>
        </Row>
      ))}
    </div>
  )
}
