import { useState } from 'react'
import { api } from '../../api'
import { useAuth } from '../../auth'
import { day, Field, time } from '../admin/fields'
import { LeaveBadge, type LeaveStatus } from '../admin/Staff'
import Manage, { useList } from '../Manage'
import NewsFeed from '../NewsFeed'

interface Visit {
  id: number
  checkInAt: string
  checkOutAt: string | null
  /** Checked in today and not out yet. */
  isOpen: boolean
}

export function TrainerHome() {
  const user = useAuth().user!
  const visits = useList<Visit>('trainer/attendance')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const open = visits.items?.find((v) => v.isOpen)

  async function record() {
    setBusy(true)
    setError('')
    try {
      await api.save(`trainer/attendance/check-${open ? 'out' : 'in'}`, null, {})
      await visits.reload()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Welcome, {user.fullName}</h1>
      <p>You are signed in as a trainer of {user.gymName}.</p>
      <p className="error" role="alert">{error || visits.error}</p>
      {visits.items && (
        <p className="notice" role="status">
          {open ? `You checked in at ${time(open.checkInAt)}. ` : 'You are not checked in. '}
          <button type="button" disabled={busy} onClick={record}>{open ? 'Check out' : 'Check in'}</button>
        </p>
      )}
      <NewsFeed />
    </>
  )
}

export function MyAttendance() {
  return (
    <Manage<Visit>
      title="My attendance"
      noun="visit"
      path="trainer/attendance"
      intro="Your last 100 days at work. Check in and out on the Home page."
      canChange={false}
      columns={['Day', 'In', 'Out']}
      cells={(v) => [day(v.checkInAt), time(v.checkInAt), v.checkOutAt && time(v.checkOutAt)]}
    />
  )
}

interface MyLeave {
  id: number
  fromDate: string
  toDate: string
  reason: string | null
  status: LeaveStatus
}

export function MyLeaves() {
  return (
    <Manage<MyLeave>
      title="My leave"
      noun="leave"
      path="trainer/leaves"
      intro="Ask for days off here. Your gym approves or rejects each request."
      addLabel="Apply for leave"
      canEdit={() => false}
      columns={['From', 'To', 'Reason', 'Status']}
      cells={(l) => [day(l.fromDate), day(l.toDate), l.reason, <LeaveBadge key="status" status={l.status} />]}
      fields={() => (
        <>
          <Field label="First day" name="fromDate" type="date" required />
          <Field label="Last day" name="toDate" type="date" required />
          <Field label="Reason (optional)" name="reason" wide />
        </>
      )}
    />
  )
}

export function MyHolidays() {
  return (
    <Manage<{ id: number; date: string; name: string }>
      title="Holidays"
      noun="holiday"
      path="trainer/holidays"
      intro="Coming days when the gym is closed."
      canChange={false}
      columns={['Day', 'Holiday']}
      cells={(h) => [day(h.date), h.name]}
    />
  )
}
