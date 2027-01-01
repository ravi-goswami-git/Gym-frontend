import '../../styles/Dashboard.scss'
import { Link } from 'react-router'
import type { Gym } from '../../api'
import { Tile } from '../admin/Dashboard'
import { day, money } from '../admin/fields'
import { useList } from '../Manage'
import { gymStatus } from './Gyms'

// Set once when the app loads; a day more or less does not matter here.
const soon = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10)

export default function Overview() {
  const { items: gyms, error } = useList<Gym>('super-admin/gyms')
  if (!gyms) return <p className={error ? 'error' : undefined} role={error ? 'alert' : 'status'}>{error || 'Loading…'}</p>

  const active = gyms.filter((g) => g.isActive)
  const monthly = active.filter((g) => !g.isTrial).reduce((sum, g) => sum + g.monthlyPrice, 0)
  const attention = gyms.filter((g) => g.isPending || (g.isActive && g.planExpiresOn && g.planExpiresOn <= soon))
    .sort((a, b) => (a.planExpiresOn ?? '').localeCompare(b.planExpiresOn ?? ''))
  return (
    <div className="stack">
      <h1>Overview</h1>
      <div className="tiles">
        <Tile icon="trainers" label="Gyms" now={gyms.length} />
        <Tile icon="checkin" label="Active gyms" now={active.length} />
        <Tile icon="clock" label="On trial" now={active.filter((g) => g.isTrial).length} />
        <Tile icon="roles" label="Suspended" now={gyms.filter((g) => !g.isActive && !g.isPending).length} />
        <Tile icon="branches" label="Active branches" now={gyms.reduce((sum, g) => sum + g.branches, 0)} />
        <Tile icon="members" label="Active members" now={gyms.reduce((sum, g) => sum + g.members, 0)} />
        <Tile icon="billing" label="Income per month" now={monthly} show={money} />
        <Tile icon="reports" label="Income per year" now={monthly * 12} show={money} />
      </div>
      <p>Income is the monthly price of every active gym that is not on trial.</p>
      <section className="card">
        <header><h2>Needs your attention</h2><Link to="../gyms">All gyms</Link></header>
        {attention.length === 0 ? <p>No gym waits for approval, and no plan ends within 30 days.</p> : (
          <div className="scroll">
            <table>
              <thead><tr><th scope="col">Gym</th><th scope="col">Plan</th><th scope="col">Plan until</th><th scope="col">Status</th></tr></thead>
              <tbody>
                {attention.map((g) => (
                  <tr key={g.id}><td>{g.name}</td><td>{g.planName}</td><td>{g.planExpiresOn && day(g.planExpiresOn)}</td><td>{gymStatus(g)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
