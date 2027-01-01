import { useState } from 'react'
import { api } from '../../api'
import Manage, { useList } from '../Manage'
import { Active, activeBadge, Badge, Choice, day, Field, Tabs, time, useCanChange, useOptions } from './fields'

const tabs = <Tabs links={[['../classes', 'Classes'], ['../classes/sessions', 'Schedule'], ['../classes/bookings', 'Bookings']]} />

interface GymClass {
  id: number
  name: string
  description: string | null
  branchId: number
  branchName: string
  isActive: boolean
}

export function Classes() {
  const { options, blocked } = useOptions('branches')
  return (
    <>
      {tabs}
      <Manage<GymClass>
        title="Classes"
        noun="class"
        path="admin/classes"
        intro="The kinds of class you run. Put them on the calendar under Schedule."
        canChange={useCanChange('Classes')}
        blocked={blocked}
        columns={['Name', 'Description', 'Branch', 'Status']}
        cells={(c) => [c.name, c.description, c.branchName, activeBadge(c.isActive)]}
        fields={(c) => (
          <>
            <Field label="Class name" name="name" defaultValue={c?.name} required autoFocus />
            <Choice label="Branch" name="branchId" options={options?.branches} value={c?.branchId} valueName={c?.branchName} />
            <Field label="Description (optional)" name="description" defaultValue={c?.description ?? ''} wide />
            <Active value={c?.isActive} label="Active: can be scheduled" />
          </>
        )}
      />
    </>
  )
}

interface Session {
  id: number
  gymClassId: number
  className: string
  trainerId: number
  trainerName: string
  startsAt: string
  minutes: number
  capacity: number
  booked: number
  isCancelled: boolean
}

export function Sessions() {
  const { options, blocked } = useOptions('trainers')
  const classes = useList<GymClass>('admin/classes')
  const offered = classes.items?.filter((c) => c.isActive)
  return (
    <>
      {tabs}
      <Manage<Session>
        title="Schedule"
        noun="session"
        path="admin/sessions"
        intro="Each time a class takes place, newest first. A trainer cannot have two sessions at once."
        canChange={useCanChange('Classes')}
        blocked={blocked || classes.error || (!offered && 'Loading…') || (offered?.length === 0 && 'First add a class under Classes.')}
        columns={['Class', 'Day', 'Time', 'Minutes', 'Trainer', 'Booked', 'Status']}
        cells={(s) => [
          s.className, day(s.startsAt), time(s.startsAt), s.minutes, s.trainerName, `${s.booked} of ${s.capacity}`,
          s.isCancelled ? <Badge tone="off">Cancelled</Badge> : <Badge tone="good">On</Badge>,
        ]}
        fields={(s) => (
          <>
            <Choice label="Class" name="gymClassId" options={offered} value={s?.gymClassId} valueName={s?.className} />
            <Choice label="Trainer" name="trainerId" options={options?.trainers} value={s?.trainerId} valueName={s?.trainerName} />
            <Field label="Starts at" name="startsAt" type="datetime-local" defaultValue={s?.startsAt.slice(0, 16) ?? `${options?.today}T07:00`} required />
            <Field label="Length in minutes" name="minutes" type="number" min={5} max={600} defaultValue={s?.minutes ?? 60} required />
            <Field label="Places" name="capacity" type="number" min={1} max={10000} defaultValue={s?.capacity ?? 20} required />
            {!s && <Field label="Weeks in a row" name="weeks" type="number" min={1} max={52} defaultValue={1} required />}
            <Choice
              label="Status" name="isCancelled" value={String(s?.isCancelled ?? false)}
              options={[{ id: 'false', name: 'On' }, { id: 'true', name: 'Cancelled' }]}
            />
          </>
        )}
        toBody={(values) => ({ ...Object.fromEntries(values), isCancelled: values.get('isCancelled') === 'true' })}
      />
    </>
  )
}

interface Booking {
  id: number
  memberName: string
  className: string
  startsAt: string
  status: 'Booked' | 'Attended' | 'NoShow' | 'Cancelled' | 'Waitlisted'
}

export function Bookings() {
  const { options, blocked } = useOptions('members')
  const sessions = useList<Session>('admin/sessions')
  const [date, setDate] = useState('')
  // A booking for a session that ended yesterday or earlier makes no sense.
  const open = sessions.items?.filter((s) => !s.isCancelled && options && s.startsAt.slice(0, 10) >= options.today).reverse()
  return (
    <>
      {tabs}
      <Manage<Booking>
        title="Bookings"
        noun="booking"
        path="admin/bookings"
        query={date && `?day=${date}`}
        intro="Who has a place in which session, by day. When a session is full, new bookings join the waiting list."
        canChange={useCanChange('Classes')}
        blocked={blocked || sessions.error || (!open && 'Loading…') || (open?.length === 0 && 'First add an upcoming session under Schedule.')}
        columns={['Member', 'Class', 'Day', 'Time', 'Status']}
        cells={(b) => [
          b.memberName, b.className, day(b.startsAt), time(b.startsAt),
          <Badge key="status" tone={b.status === 'NoShow' || b.status === 'Waitlisted' ? 'warn' : b.status === 'Cancelled' ? 'off' : 'good'}>{b.status === 'NoShow' ? 'No show' : b.status === 'Waitlisted' ? 'Waiting list' : b.status}</Badge>,
        ]}
        canEdit={() => false}
        tools={
          <label className="inline">
            Day
            <input type="date" value={date || (options?.today ?? '')} onChange={(e) => setDate(e.target.value)} />
          </label>
        }
        fields={() => (
          <>
            <Choice label="Member" name="memberId" options={options?.members} />
            <Choice
              label="Session" name="classSessionId"
              options={open?.map((s) => ({
                id: s.id, name: `${s.className}, ${day(s.startsAt)} ${time(s.startsAt)} (${s.booked < s.capacity ? `${s.capacity - s.booked} left` : 'full, waiting list'})`,
              }))}
            />
          </>
        )}
        actions={(b, run) => (b.status === 'Booked' ? (['Attended', 'NoShow', 'Cancelled'] as const) : b.status === 'Waitlisted' ? (['Cancelled'] as const) : []).map((status) => (
          <button key={status} type="button" className="quiet" onClick={() => run(() => api.save('admin/bookings', b.id, { status }))}>
            {status === 'NoShow' ? 'No show' : status === 'Cancelled' ? 'Cancel booking' : 'Attended'}
          </button>
        ))}
      />
    </>
  )
}
