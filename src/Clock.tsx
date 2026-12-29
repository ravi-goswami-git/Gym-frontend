import './styles/Clock.scss'
import { useEffect, useState } from 'react'
import Icon from './Icon'
import Select from './Select'

interface Settings {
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

function Now({ zone, hour24, seconds }: Settings) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const timeZone = zone || deviceZone
  return (
    <span>
      <strong>
        {now.toLocaleTimeString('en-IN', {
          timeZone, hour: hour24 ? '2-digit' : 'numeric', minute: '2-digit', second: seconds ? '2-digit' : undefined,
          hourCycle: hour24 ? 'h23' : 'h12', timeZoneName: 'short',
        })}
      </strong>
      <small>{now.toLocaleDateString('en-IN', { timeZone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</small>
    </span>
  )
}

/** The date and time in the region each person chooses. Kept in this browser, separately for each login. */
export default function Clock({ userId }: { userId: number }) {
  const key = `clock-${userId}`
  const [settings, setSettings] = useState<Settings>(() => ({
    zone: '', hour24: false, seconds: true, ...JSON.parse(localStorage.getItem(key) ?? '{}'),
  }))

  function change(changed: Partial<Settings>) {
    const next = { ...settings, ...changed }
    localStorage.setItem(key, JSON.stringify(next))
    setSettings(next)
  }

  return (
    <div className="clock">
      <button type="button" popoverTarget="clock-settings" title="Change the region and format">
        <Icon name="clock" />
        <Now {...settings} />
      </button>
      <div id="clock-settings" className="clock-settings" popover="auto">
        <div className="field">
          Region
          <Select label="Region" options={zones} value={settings.zone} onChange={(zone) => change({ zone })} />
        </div>
        <label className="check">
          <input type="checkbox" checked={settings.hour24} onChange={(e) => change({ hour24: e.target.checked })} />
          24-hour time
        </label>
        <label className="check">
          <input type="checkbox" checked={settings.seconds} onChange={(e) => change({ seconds: e.target.checked })} />
          Show seconds
        </label>
      </div>
    </div>
  )
}
