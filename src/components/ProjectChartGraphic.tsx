import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Bar, BarChart, LabelList, PolarAngleAxis, RadialBar, RadialBarChart, XAxis, YAxis } from 'recharts'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import type { ProjectChart } from '@/data/projects'

export default function ProjectChartGraphic({ chart }: { chart: ProjectChart }) {
  return chart.type === 'radial' ? <RadialFigure chart={chart} /> : <BarFigure chart={chart} />
}

function BarFigure({ chart }: { chart: ProjectChart }) {
  const still = useReducedMotion() ?? false
  const horizontal = chart.layout === 'horizontal'
  const data = chart.data ?? []
  const config = { value: { label: chart.unit ?? 'Value', color: 'var(--accent)' } } satisfies ChartConfig
  const fmt = (v: unknown) => (typeof v === 'number' ? v.toLocaleString('en', { maximumFractionDigits: chart.decimals ?? 0 }) : String(v))
  return horizontal ? (
    <ChartContainer config={config} className="aspect-auto w-full" style={{ height: Math.max(220, data.length * 36) }}>
      <BarChart data={data} layout="vertical" margin={{ left: 4, right: 60 }}>
        <YAxis dataKey="label" type="category" tickLine={false} axisLine={false} width={92} tick={{ fontSize: 13 }} />
        <XAxis type="number" hide />
        <Bar dataKey="value" fill="var(--color-value)" radius={4} barSize={16} isAnimationActive={!still} animationDuration={700} animationEasing="ease-out">
          <LabelList dataKey="value" position="right" formatter={fmt} className="fill-ink-2" fontSize={13} />
        </Bar>
      </BarChart>
    </ChartContainer>
  ) : (
    <ChartContainer config={config} className="aspect-[16/9] w-full">
      <BarChart data={data} margin={{ top: 30 }}>
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 13 }} />
        <Bar dataKey="value" fill="var(--color-value)" radius={6} maxBarSize={96} isAnimationActive={!still} animationDuration={700} animationEasing="ease-out">
          <LabelList dataKey="value" position="top" formatter={fmt} className="fill-ink" fontSize={15} fontWeight={700} />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}

function RadialFigure({ chart }: { chart: ProjectChart }) {
  const still = useReducedMotion() ?? false
  const config = { value: { label: chart.unit ?? 'Value', color: 'var(--accent)' } } satisfies ChartConfig
  const value = chart.value ?? 0
  const [track, setTrack] = useState('rgb(0 0 0 / 0.08)')
  useEffect(() => {
    const read = () => setTrack(document.documentElement.classList.contains('dark') ? 'rgb(255 255 255 / 0.12)' : 'rgb(0 0 0 / 0.08)')
    read()
    const mo = new MutationObserver(read)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[260px]">
      <ChartContainer config={config} className="absolute inset-0 aspect-square">
        <RadialBarChart data={[{ value, fill: 'var(--color-value)' }]} startAngle={90} endAngle={-270} innerRadius="78%" outerRadius="100%">
          <PolarAngleAxis type="number" domain={[0, chart.max ?? 100]} tick={false} axisLine={false} />
          <RadialBar dataKey="value" cornerRadius={999} background={{ fill: track }} isAnimationActive={!still} animationDuration={900} />
        </RadialBarChart>
      </ChartContainer>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="text-[2.75rem] leading-none font-bold tracking-[-0.035em] tabular-nums">{value.toFixed(2)}</span>
        <span className="mt-1.5 text-[13px] text-ink-2">{chart.center ?? chart.unit}</span>
      </div>
    </div>
  )
}
