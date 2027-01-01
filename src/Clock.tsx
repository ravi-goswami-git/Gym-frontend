import './styles/Clock.scss'
import { useEffect, useState } from 'react'
import Icon from './Icon'
import Select from './Select'

interface Settings {
  /** One of `styles`. */
  style: string
  /** IANA name. Empty follows the device. */
  zone: string
  hour24: boolean
  seconds: boolean
}

const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone
// Browsers still list Kolkata under its old name.
const zoneName = (zone: string) => zone.replace('Calcutta', 'Kolkata').replaceAll('_', ' ')
const zones = [
  { id: '', name: `This device (${zoneName(deviceZone)})` },
  ...Intl.supportedValuesOf('timeZone').map((zone) => ({ id: zone, name: zoneName(zone) })),
]

const styles = [
  { id: 'digital', name: 'Digital' },
  { id: 'cards', name: 'Digital, cards' },
  { id: 'marks', name: 'Analogue, lines' },
  { id: 'numbers', name: 'Analogue, numbers' },
  { id: 'roman', name: 'Analogue, Roman numbers' },
  { id: 'station', name: 'Analogue, railway station' },
]
const isAnalogue = (style: string) => !['digital', 'cards'].includes(style)
/** At 12, 3, 6 and 9 o'clock. The other analogue styles have lines instead. */
const numerals: Record<string, string[]> = { numbers: ['12', '3', '6', '9'], roman: ['XII', 'III', 'VI', 'IX'] }

function Dial({ now, timeZone, style, seconds }: { now: Date; timeZone: string; style: string; seconds: boolean }) {
  const time = now.toLocaleTimeString('en-GB', { timeZone })
  const [h, m, s] = time.split(':').map(Number)
  const hand = (className: string, length: number, degrees: number) =>
    <line className={className} x1="50" y1="50" x2="50" y2={50 - length} transform={`rotate(${degrees} 50 50)`} />

  return (
    <svg className={`dial ${style}`} viewBox="0 0 100 100" role="img" aria-label={time.slice(0, 5)}>
      <circle cx="50" cy="50" r="48" />
      {numerals[style]?.map((text, i) => (
        <text key={text} x={[50, 82, 50, 18][i]} y={[18, 50, 82, 50][i]}>{text}</text>
      )) ?? Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="50" y1="7" x2="50" y2={i % 3 ? 14 : 20} transform={`rotate(${i * 30} 50 50)`} />
      ))}
      {hand('hour', 21, h * 30 + m / 2)}
      {hand('minute', 36, m * 6 + s / 10)}
      {seconds && hand('second', 38, s * 6)}
    </svg>
  )
}

function Now({ style, zone, hour24, seconds }: Settings) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const timeZone = zone || deviceZone
  const time = new Intl.DateTimeFormat('en-IN', {
    timeZone, hour: hour24 ? '2-digit' : 'numeric', minute: '2-digit', second: seconds ? '2-digit' : undefined,
    hourCycle: hour24 ? 'h23' : 'h12', timeZoneName: 'short',
  }).formatToParts(now)
  const date = now.toLocaleDateString('en-IN', { timeZone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

  if (isAnalogue(style))
    return (
      <>
        <Dial now={now} timeZone={timeZone} style={style} seconds={seconds} />
        <span>
          <strong>{date}</strong>
          <small>{time.find((part) => part.type === 'timeZoneName')?.value}</small>
        </span>
      </>
    )
  return (
    <>
      <Icon name="clock" />
      <span>
        <strong className={style}>
          {time.map(({ type, value }, i) => <span key={i} className={type}>{value}</span>)}
        </strong>
        <small>{date}</small>
      </span>
    </>
  )
}

/** The date and time in the region each person chooses. Kept in this browser, separately for each login. */
export default function Clock({ userId }: { userId: number }) {
  const key = `clock-${userId}`
  const [settings, setSettings] = useState<Settings>(() => ({
    style: 'digital', zone: '', hour24: false, seconds: true, ...JSON.parse(localStorage.getItem(key) ?? '{}'),
  }))

  function change(changed: Partial<Settings>) {
    const next = { ...settings, ...changed }
    localStorage.setItem(key, JSON.stringify(next))
    setSettings(next)
  }

  return (
    <div className="clock">
      <button type="button" popoverTarget="clock-settings" title="Change the clock style, region and format">
        <Now {...settings} />
      </button>
      <div id="clock-settings" className="clock-settings" popover="auto">
        <div className="field">
          Style
          <Select label="Style" options={styles} value={settings.style} onChange={(style) => change({ style })} />
        </div>
        <div className="field">
          Region
          <Select label="Region" options={zones} value={settings.zone} onChange={(zone) => change({ zone })} />
        </div>
        {!isAnalogue(settings.style) && (
          <label className="check">
            <input type="checkbox" checked={settings.hour24} onChange={(e) => change({ hour24: e.target.checked })} />
            24-hour time
          </label>
        )}
        <label className="check">
          <input type="checkbox" checked={settings.seconds} onChange={(e) => change({ seconds: e.target.checked })} />
          Show seconds
        </label>
      </div>
    </div>
  )
}
