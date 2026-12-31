import '../../styles/Dashboard.scss'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, type Area } from '../../api'
import { useAuth } from '../../auth'
import Select from '../../Select'
import Icon, { type IconName } from '../../Icon'
import { Donut, TrendChart } from './charts'
import { Badge, day, money, time, useOptions } from './fields'

interface Stat {
  now: number
  before: number
}

/** A null figure means the role has no access to its area. */
interface Figures {
  members: number | null
  activeMemberships: number | null
  checkIns: Stat | null
  revenue: Stat | null
  expenses: Stat | null
  trend: { day: string; checkIns: number | null; newMembers: number | null }[] | null
  plans: { name: string; count: number }[] | null
  activity: { kind: 'Joined' | 'CheckIn' | 'Payment'; name: string; at: string; amount: number | null }[]
  today: { checkIns: number | null; newMembers: number | null; classBookings: number | null; expiringSoon: number | null }
  toDo: { unpaidInvoices: number | null; followUps: number | null; lowStock: number | null; servicesDue: number | null; leaveRequests: number | null }
}

const quickAdd: [to: string, label: string, icon: IconName, area: Area][] = [
  ['../members?add', 'Add member', 'members', 'Members'],
  ['../leads?add', 'Add lead', 'leads', 'Leads'],
  ['../check-ins?add', 'Check in', 'checkin', 'Attendance'],
  ['../memberships?add', 'Sell membership', 'card', 'Payments'],
  ['../trainers?add', 'Add trainer', 'trainers', 'Trainers'],
  ['../classes?add', 'Add class', 'classes', 'Classes'],
  ['../plans?add', 'Add plan', 'plans', 'MembershipPlans'],
  ['../expenses?add', 'Add expense', 'expenses', 'Expenses'],
]

/** Without an earlier figure it shows no change. For a cost, less is better. */
export function Tile({ icon, label, now, before, days, isCost = false, show = (n) => n.toLocaleString('en-IN') }: {
  icon: IconName
  label: string
  now: number
  before?: number
  days?: number
  isCost?: boolean
  show?: (value: number) => string
}) {
  const change = now - (before ?? now)
  const size = before ? `${Math.abs((change / before) * 100).toFixed(1)}%` : show(Math.abs(change))
  return (
    <section className="card tile">
      <span className="tile-icon"><Icon name={icon} /></span>
      <div>
        <h2>{label}</h2>
        <strong className="figure">{show(now)}</strong>
        {before !== undefined && (
          <span className="change">
            {change === 0 ? 'No change' : (
              <Badge tone={change > 0 === isCost ? 'warn' : 'good'}>{change > 0 ? '↑ Up' : '↓ Down'} {size}</Badge>
            )}
            <small>in {days} days</small>
          </span>
        )}
      </div>
    </section>
  )
}

function greeting() {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

export default function Dashboard() {
  const user = useAuth().user!
  const { options } = useOptions()
  const [days, setDays] = useState(30)
  const [branch, setBranch] = useState('')
  const [figures, setFigures] = useState<{ days: number; data: Figures } | null>(null)
  const [error, setError] = useState('')
  const [series, setSeries] = useState<'checkIns' | 'newMembers'>('checkIns')

  useEffect(() => {
    let current = true
    api.get<Figures>(`admin/dashboard?days=${days}${branch && `&branchId=${branch}`}`).then(
      (data) => {
        if (!current) return
        setFigures({ days, data })
        setError('')
      },
      (e: Error) => current && setError(e.message),
    )
    return () => {
      current = false
    }
  }, [days, branch])

  const data = figures?.data
  const canAdd = quickAdd.filter(([, , , area]) => user.access?.[area] === 'Manage')
  const hasAccess = Object.keys(user.access ?? {}).length > 0
  // Falls back to the series the role can see.
  const shown = data?.trend?.[0][series] == null ? (series === 'checkIns' ? 'newMembers' : 'checkIns') : series
  const points = data?.trend?.map((d) => ({ day: d.day, value: d[shown] ?? 0 }))
  const both = data?.trend?.[0].checkIns != null && data.trend[0].newMembers != null
  const seriesName = { checkIns: 'Check-ins', newMembers: 'New members' }

  const today: [IconName, string, number | null | undefined, to?: string][] = [
    ['checkin', 'Check-ins', data?.today.checkIns],
    ['members', 'New members', data?.today.newMembers],
    ['classes', 'Class bookings', data?.today.classBookings],
    ['card', 'Memberships ending within 7 days', data?.today.expiringSoon],
    ['billing', 'Unpaid invoices', data?.toDo.unpaidInvoices, '../payments'],
    ['leads', 'Lead follow-ups due', data?.toDo.followUps, '../leads'],
    ['inventory', 'Products low in stock', data?.toDo.lowStock, '../inventory'],
    ['equipment', 'Equipment services overdue', data?.toDo.servicesDue, '../equipment'],
    ['staff', 'Leave requests to answer', data?.toDo.leaveRequests, '../staff/leave'],
  ]

  return (
    <div className="dashboard">
      <div className="toolbar">
        <div>
          <h1>{greeting()}, {user.fullName.split(' ')[0]}</h1>
          <p>Here is how <strong>{user.gymName}</strong> is doing.</p>
        </div>
        <div className="filters">
          <Select label="Branch" options={[{ id: '', name: 'All branches' }, ...(options?.branches ?? [])]} value={branch} onChange={setBranch} />
          <Select
            label="Period" options={[7, 30, 90].map((d) => ({ id: d, name: `Last ${d} days` }))}
            value={days} onChange={(d) => setDays(Number(d))}
          />
        </div>
      </div>
      <p className="error" role="alert">{error}</p>
      {!hasAccess && <p className="notice">You have no access yet. Ask the platform administrator for a role.</p>}

      {canAdd.length > 0 && (
        <nav className="quick" aria-label="Quick add">
          {canAdd.map(([to, label, icon]) => <Link key={to} to={to}><Icon name={icon} />{label}</Link>)}
        </nav>
      )}

      {data && figures && (
        <>
          <div className="tiles">
            {data.members !== null && <Tile icon="members" label="Active members" now={data.members} />}
            {data.activeMemberships !== null && <Tile icon="card" label="Active memberships" now={data.activeMemberships} />}
            {data.checkIns && <Tile icon="checkin" label="Check-ins" {...data.checkIns} days={figures.days} />}
            {data.revenue && <Tile icon="billing" label="Money received" {...data.revenue} days={figures.days} show={money} />}
            {data.expenses && <Tile icon="expenses" label="Expenses" {...data.expenses} days={figures.days} isCost show={money} />}
          </div>

          <div className="panels">
            {points && (
              <section className="card span-2">
                <header>
                  <h2>{seriesName[shown]} per day</h2>
                  {both && (
                    <div className="switch" role="group" aria-label="Show">
                      {(['checkIns', 'newMembers'] as const).map((s) => (
                        <button key={s} type="button" aria-pressed={s === shown} onClick={() => setSeries(s)}>{seriesName[s]}</button>
                      ))}
                    </div>
                  )}
                </header>
                <TrendChart key={points.length} points={points} unit={seriesName[shown].toLowerCase()} />
                <details>
                  <summary>Show as a table</summary>
                  <div className="scroll">
                    <table>
                      <thead><tr><th scope="col">Day</th><th scope="col">{seriesName[shown]}</th></tr></thead>
                      <tbody>{points.map((p) => <tr key={p.day}><td>{day(p.day)}</td><td>{p.value}</td></tr>)}</tbody>
                    </table>
                  </div>
                </details>
              </section>
            )}
            {data.plans && (
              <section className="card">
                <header><h2>Memberships by plan</h2><Link to="../memberships">View all</Link></header>
                {data.plans.length ? <Donut parts={data.plans} unit="active" /> : <p>No active memberships yet.</p>}
              </section>
            )}
            {hasAccess && (
              <section className="card">
                <header><h2>Recent activity</h2></header>
                {data.activity.length === 0 && <p>Nothing has happened yet.</p>}
                <ul className="activity">
                  {data.activity.map((a, i) => (
                    <li key={i}>
                      <span className="tile-icon">
                        <Icon name={a.kind === 'Joined' ? 'members' : a.kind === 'CheckIn' ? 'checkin' : 'billing'} />
                      </span>
                      <span>{a.name}<small>{day(a.at)}, {time(a.at)}</small></span>
                      <Badge tone={a.kind === 'Joined' ? 'off' : 'good'}>
                        {a.kind === 'Joined' ? 'Joined' : a.kind === 'CheckIn' ? 'Check-in' : `Paid ${money(a.amount!)}`}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {today.some(([, , value]) => value != null) && (
              <section className="card">
                <header><h2>Today at a glance</h2></header>
                <ul className="activity">
                  {today.map(([icon, label, value, to]) => value != null && (
                    <li key={label}>
                      <span className="tile-icon"><Icon name={icon} /></span>
                      <span>{to ? <Link to={to}>{label}</Link> : label}</span>
                      <strong className="figure">{value}</strong>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {user.access?.Payments === 'Manage' && (
              <section className="card promo">
                <h2>Grow your memberships</h2>
                <p>Sell or renew a membership. The invoice is made for you.</p>
                <Link className="button lime" to="../memberships?add">Sell membership</Link>
              </section>
            )}
          </div>
        </>
      )}
    </div>
  )
}
