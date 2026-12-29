import '../../styles/charts.scss'
import { useState } from 'react'
import { day } from './fields'

export interface Point {
  day: string
  value: number
}

/** Top of the axis: four equal steps of a round whole number, at or above the highest value. */
function roundTop(highest: number) {
  const step = Math.max(1, highest / 4)
  const size = 10 ** Math.floor(Math.log10(step))
  return 4 * [1, 2, 3, 5, 10].map((n) => n * size).find((n) => n >= step)!
}

export function TrendChart({ points, unit }: { points: Point[]; unit: string }) {
  const [at, setAt] = useState<number | null>(null)
  const last = points.length - 1
  const highest = Math.max(...points.map((p) => p.value))
  const top = roundTop(highest)
  const x = (i: number) => (i / last) * 100
  const y = (value: number) => 100 - (value / top) * 100
  const line = points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')
  const labels = [0, 1, 2, 3, 4].map((i) => Math.round((i / 4) * last))
  const short = (date: string) => day(date).replace(/ \d{4}$/, '')
  const shown = at === null ? null : points[at]

  return (
    <div className="trend">
      <div className="y-axis" aria-hidden="true">
        {[4, 3, 2, 1, 0].map((step) => <span key={step}>{((top * step) / 4).toLocaleString('en-IN')}</span>)}
      </div>
      <div
        className="plot"
        role="slider"
        tabIndex={0}
        aria-label={`${unit} per day. Use the arrow keys to read each day.`}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at ?? last}
        aria-valuetext={`${day(points[at ?? last].day)}: ${points[at ?? last].value} ${unit}`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          setAt(Math.min(last, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * last))))
        }}
        onPointerLeave={() => setAt(null)}
        onFocus={() => setAt((i) => i ?? last)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
          if (!step) return
          e.preventDefault()
          setAt((i) => Math.min(last, Math.max(0, (i ?? last) + step)))
        }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--series-1)" stopOpacity="0.45" />
              <stop offset="1" stopColor="var(--series-1)" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          {[0, 25, 50, 75, 100].map((g) => <line key={g} className="gridline" x1="0" x2="100" y1={g} y2={g} />)}
          <polygon points={`0,100 ${line} 100,100`} fill="url(#trend-fill)" />
          <polyline points={line} fill="none" stroke="var(--series-1)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {shown && (
          <>
            <i className="crosshair" style={{ left: `${x(at!)}%` }} />
            <i className="dot" style={{ left: `${x(at!)}%`, top: `${y(shown.value)}%` }} />
            <span className="tooltip" style={{ left: `${Math.min(88, Math.max(12, x(at!)))}%` }}>
              <strong>{shown.value.toLocaleString('en-IN')} {unit}</strong>
              {day(shown.day)}
            </span>
          </>
        )}
      </div>
      <div className="x-axis" aria-hidden="true">
        {labels.map((i) => <span key={i}>{short(points[i].day)}</span>)}
      </div>
    </div>
  )
}

/** Shares of a whole. The four largest get a colour, the rest become "Other". */
export function Donut({ parts, unit }: { parts: { name: string; count: number }[]; unit: string }) {
  const total = parts.reduce((sum, p) => sum + p.count, 0)
  const rest = parts.slice(4).reduce((sum, p) => sum + p.count, 0)
  const shown = rest > 0 ? [...parts.slice(0, 4), { name: 'Other', count: rest }] : parts
  const color = (i: number) => (i < 4 ? `var(--series-${i + 1})` : 'var(--series-other)')
  // The circle's length is 100, so a share in percent is also a length along it.
  const gap = shown.length > 1 ? 1.2 : 0
  const arcs = shown.map((part, i) => {
    const share = (part.count / total) * 100
    const start = (shown.slice(0, i).reduce((sum, p) => sum + p.count, 0) / total) * 100
    return { ...part, share, start, length: Math.max(0.3, share - gap) }
  })

  return (
    <div className="donut">
      <div className="ring">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          {arcs.map((arc, i) => (
            <circle
              key={arc.name} cx="20" cy="20" r="15.9155" fill="none" stroke={color(i)} strokeWidth="5"
              strokeDasharray={`${arc.length} ${100 - arc.length}`} strokeDashoffset={25 - arc.start}
            >
              <title>{`${arc.name}: ${arc.count}`}</title>
            </circle>
          ))}
        </svg>
        <span><strong>{total.toLocaleString('en-IN')}</strong>{unit}</span>
      </div>
      <ul>
        {arcs.map((arc, i) => (
          <li key={arc.name}>
            <i style={{ background: color(i) }} />
            <span>{arc.name}</span>
            <strong>{arc.count}</strong>
            <span className="share">{Math.round(arc.share)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
