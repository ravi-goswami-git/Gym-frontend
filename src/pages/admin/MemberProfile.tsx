import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../api'
import { activeBadge, day, methodName, money, time, useCanChange, useOptions, words } from './fields'

interface Plan {
  id: number
  name: string
  startsOn: string
  endsOn: string | null
}

/** A null list means the role has no access to its area. */
interface History {
  member: {
    id: number
    memberCode: string
    fullName: string
    email: string
    phone: string | null
    isActive: boolean
    joinedOn: string
    fitnessGoal: string | null
    preferredTime: string | null
    medicalNotes: string | null
    emergencyContactName: string | null
    emergencyContactPhone: string | null
    branchName: string
    trainerName: string | null
  }
  memberships: { id: number; planName: string; startDate: string; endDate: string; price: number; status: string }[] | null
  payments: { id: number; invoiceNumber: string; amount: number; method: string; at: string }[] | null
  visits: { id: number; branchName: string; checkInAt: string; checkOutAt: string | null }[] | null
  bookings: { id: number; className: string; startsAt: string; status: string }[] | null
  workouts: Plan[] | null
  diets: Plan[] | null
  progress: { id: number; recordedOn: string; weightKg: number; bodyFatPercent: number | null; waistCm: number | null; notes: string | null }[] | null
}

function Section<T extends { id: number }>({ title, items, columns, cells }: {
  title: string
  items: T[] | null
  columns: string[]
  cells: (item: T) => ReactNode[]
}) {
  return items && (
    <section className="card">
      <h2>{title}</h2>
      {items.length === 0 ? <p>Nothing here yet.</p> : (
        <div className="scroll">
          <table>
            <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>
              {items.map((item) => <tr key={item.id}>{cells(item).map((cell, i) => <td key={columns[i]}>{cell}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default function MemberProfile() {
  const { id } = useParams()
  const { options } = useOptions()
  const canSell = useCanChange('Payments')
  const [data, setData] = useState<History | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api.get<History>(`admin/members/${id}/history`).then(setData, (e: Error) => setError(e.message))
  }, [id])

  if (!data) return <p className={error ? 'error' : undefined} role={error ? 'alert' : 'status'}>{error || 'Loading…'}</p>

  const m = data.member
  // A renewal starts the day after the last membership, or today when that has passed.
  const last = data.memberships?.find((s) => s.status !== 'Cancelled')?.endDate
  const start = last && options && last >= options.today
    ? new Date(Date.parse(last) + 86_400_000).toISOString().slice(0, 10)
    : options?.today
  const details: [string, ReactNode][] = [
    ['Email', m.email], ['Phone', m.phone], ['Branch', m.branchName], ['Trainer', m.trainerName], ['Joined', day(m.joinedOn)],
    ['Fitness goal', m.fitnessGoal], ['Trains at', m.preferredTime], ['Medical notes', m.medicalNotes],
    ['Emergency contact', [m.emergencyContactName, m.emergencyContactPhone].filter(Boolean).join(', ')],
  ]
  const until = (p: Plan) => [p.name, day(p.startsOn), p.endsOn && day(p.endsOn)]

  return (
    <div className="stack">
      <div className="toolbar">
        <h1>{m.fullName} ({m.memberCode}) {activeBadge(m.isActive)}</h1>
        {canSell && start && <Link className="button" to={`../memberships?add&member=${m.id}&start=${start}`}>{last ? 'Renew membership' : 'Sell membership'}</Link>}
      </div>
      <section className="card">
        <dl>{details.map(([label, value]) => value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      <Section title="Memberships" items={data.memberships} columns={['Plan', 'Starts', 'Ends', 'Price', 'Status']}
        cells={(s) => [s.planName, day(s.startDate), day(s.endDate), money(s.price), s.status]} />
      <Section title="Payments" items={data.payments} columns={['Invoice', 'Amount', 'Paid by', 'Date']}
        cells={(p) => [p.invoiceNumber, money(p.amount), methodName(p.method), day(p.at)]} />
      <Section title="Check-ins" items={data.visits} columns={['Branch', 'Day', 'In', 'Out']}
        cells={(v) => [v.branchName, day(v.checkInAt), time(v.checkInAt), v.checkOutAt && time(v.checkOutAt)]} />
      <Section title="Class bookings" items={data.bookings} columns={['Class', 'Day', 'Time', 'Status']}
        cells={(b) => [b.className, day(b.startsAt), time(b.startsAt), words(b.status)]} />
      <Section title="Progress" items={data.progress} columns={['Date', 'Weight (kg)', 'Body fat (%)', 'Waist (cm)', 'Notes']}
        cells={(p) => [day(p.recordedOn), p.weightKg, p.bodyFatPercent, p.waistCm, p.notes]} />
      <Section title="Workout plans" items={data.workouts} columns={['Plan', 'Starts', 'Ends']} cells={until} />
      <Section title="Diet plans" items={data.diets} columns={['Plan', 'Starts', 'Ends']} cells={until} />
    </div>
  )
}
