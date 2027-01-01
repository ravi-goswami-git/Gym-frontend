import { useState } from 'react'
import { api } from '../../api'
import Select from '../../Select'
import Manage from '../Manage'
import { Active, activeBadge, Badge, Choice, day, Field, methods, money, Tabs, time, useCanChange, useOptions, words } from './fields'

const tabs = <Tabs links={[['../staff', 'Staff'], ['../staff/leave', 'Leave'], ['../staff/salaries', 'Salaries'], ['../staff/trainers', 'Trainer attendance'], ['../staff/holidays', 'Holidays']]} />

interface Employee {
  id: number
  fullName: string
  job: string
  branchId: number
  branchName: string
  phone: string | null
  email: string | null
  shift: string | null
  monthlySalary: number | null
  joinedOn: string
  isActive: boolean
}

export function Employees() {
  const { options, blocked } = useOptions('branches')
  return (
    <>
      {tabs}
      <Manage<Employee>
        title="Staff"
        noun="employee"
        path="admin/staff"
        intro="Everyone who works here except trainers, who have their own page. This does not give anyone a login."
        canChange={useCanChange('Staff')}
        blocked={blocked}
        columns={['Name', 'Job', 'Branch', 'Shift', 'Phone', 'Salary', 'Joined', 'Status']}
        cells={(e) => [
          e.fullName, words(e.job), e.branchName, e.shift, e.phone, e.monthlySalary !== null && money(e.monthlySalary), day(e.joinedOn), activeBadge(e.isActive),
        ]}
        fields={(e) => (
          <>
            <Field label="Full name" name="fullName" defaultValue={e?.fullName} required autoFocus />
            <Choice label="Job" name="job" options={['Manager', 'Receptionist', 'Accountant', 'Sales', 'Housekeeping', 'Security', 'Other']} value={e?.job} />
            <Choice label="Branch" name="branchId" options={options?.branches} value={e?.branchId} valueName={e?.branchName} />
            <Field label="Shift (optional), such as Mon to Sat, 6 to 14" name="shift" defaultValue={e?.shift ?? ''} />
            <Field label="Phone (optional)" name="phone" type="tel" defaultValue={e?.phone ?? ''} />
            <Field label="Email (optional)" name="email" type="email" defaultValue={e?.email ?? ''} />
            <Field label="Monthly salary (optional)" name="monthlySalary" type="number" min={0} step="0.01" defaultValue={e?.monthlySalary ?? ''} />
            <Field label="Joined on" name="joinedOn" type="date" defaultValue={e?.joinedOn ?? options?.today} required />
            <Active value={e?.isActive} label="Active: works here now" />
          </>
        )}
      />
    </>
  )
}

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected'

interface Leave {
  id: number
  person: string
  personName: string
  fromDate: string
  toDate: string
  reason: string | null
  status: LeaveStatus
}

const leaveTone = { Pending: 'warn', Approved: 'good', Rejected: 'off' } as const
export const LeaveBadge = ({ status }: { status: LeaveStatus }) => <Badge tone={leaveTone[status]}>{status}</Badge>

export function Leaves() {
  const { options, blocked } = useOptions()
  const people = options && [
    ...options.staff.map((e) => ({ id: `E${e.id}`, name: e.name })),
    ...options.trainers.map((t) => ({ id: `T${t.id}`, name: `${t.name} (trainer)` })),
  ]
  return (
    <>
      {tabs}
      <Manage<Leave>
        title="Leave"
        noun="leave"
        path="admin/leaves"
        intro="Days off of staff and trainers. Requests without an answer come first."
        canChange={useCanChange('Staff')}
        blocked={blocked || (people?.length === 0 && 'First add an employee or a trainer.')}
        columns={['Name', 'From', 'To', 'Reason', 'Status']}
        cells={(l) => [l.personName, day(l.fromDate), day(l.toDate), l.reason, <LeaveBadge key="status" status={l.status} />]}
        actions={(l, run) => l.status === 'Pending' && (['Approved', 'Rejected'] as const).map((status) => (
          <button key={status} type="button" className="quiet" onClick={() => run(() => api.save('admin/leaves', l.id, { ...l, status }))}>
            {status === 'Approved' ? 'Approve' : 'Reject'}
          </button>
        ))}
        fields={(l) => (
          <>
            <Choice label="Who" name="person" options={people ?? []} value={l?.person} valueName={l?.personName} />
            <Field label="First day" name="fromDate" type="date" defaultValue={l?.fromDate ?? options?.today} required />
            <Field label="Last day" name="toDate" type="date" defaultValue={l?.toDate ?? options?.today} required />
            <Choice label="Status" name="status" options={['Pending', 'Approved', 'Rejected']} value={l?.status ?? 'Pending'} />
            <Field label="Reason (optional)" name="reason" defaultValue={l?.reason ?? ''} wide />
          </>
        )}
      />
    </>
  )
}

interface Payslip {
  id: number
  month: string
  personName: string
  job: string
  basic: number
  extra: number
  deductions: number
  net: number
  paidOn: string | null
}

export function Payslips() {
  const { options, blocked } = useOptions()
  const [method, setMethod] = useState('BankTransfer')
  const month = (p: Payslip) => new Date(`${p.month}T00:00`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
  return (
    <>
      {tabs}
      <Manage<Payslip>
        title="Salaries"
        noun="payslip"
        path="admin/payslips"
        intro="Prepare a month to get a payslip for everyone with a salary. Paying one records the expense, so do not add it under Expenses again."
        canChange={useCanChange('Staff')}
        blocked={blocked}
        addLabel="Prepare a month"
        canEdit={(p) => !p.paidOn}
        columns={['Name', 'Job', 'Month', 'Salary', 'Extra', 'Deductions', 'To pay', 'Status']}
        cells={(p) => [
          p.personName, words(p.job), month(p), money(p.basic), money(p.extra), money(p.deductions), money(p.net),
          p.paidOn ? <Badge tone="good">Paid {day(p.paidOn)}</Badge> : <Badge tone="warn">Not paid</Badge>,
        ]}
        tools={<Select label="Pay by" options={methods.map((m) => ({ ...m, name: `Pay by ${m.name}` }))} value={method} onChange={setMethod} />}
        fields={(p) => p ? (
          <>
            <p><strong>{p.personName}</strong>, {month(p)}: salary {money(p.basic)}</p>
            <Field label="Extra: allowance, commission, incentive" name="extra" type="number" min={0} step="0.01" defaultValue={p.extra} />
            <Field label="Deductions" name="deductions" type="number" min={0} step="0.01" defaultValue={p.deductions} />
          </>
        ) : (
          <Field label="Month" name="month" type="month" max={options?.today.slice(0, 7)} defaultValue={options?.today.slice(0, 7)} placeholder="2026-12" pattern="\d{4}-\d{2}" required />
        )}
        toBody={(values, p) => ({ ...Object.fromEntries([...values].map(([name, value]) => [name, value || null])), ...(!p && { month: `${values.get('month')}-01` }) })}
        actions={(p, run) => !p.paidOn && (
          <button
            type="button" className="quiet" aria-label={`Mark the salary of ${p.personName} for ${month(p)} as paid`}
            onClick={() => confirm(`Mark ${money(p.net)} to ${p.personName} as paid? This cannot be undone.`) && run(() => api.put(`admin/payslips/${p.id}/pay`, { method }))}
          >
            Mark paid
          </button>
        )}
      />
    </>
  )
}

interface TrainerVisit {
  id: number
  trainerName: string
  checkInAt: string
  checkOutAt: string | null
}

export function TrainerAttendance() {
  return (
    <>
      {tabs}
      <Manage<TrainerVisit>
        title="Trainer attendance"
        noun="visit"
        path="admin/trainer-attendance"
        intro="When trainers came to work and left. Trainers record this themselves after signing in."
        canChange={false}
        columns={['Trainer', 'Day', 'In', 'Out']}
        cells={(v) => [v.trainerName, day(v.checkInAt), time(v.checkInAt), v.checkOutAt && time(v.checkOutAt)]}
      />
    </>
  )
}

interface Holiday {
  id: number
  date: string
  name: string
  isActive: boolean
}

export function Holidays() {
  return (
    <>
      {tabs}
      <Manage<Holiday>
        title="Holidays"
        noun="holiday"
        path="admin/holidays"
        intro="Days when the gym is closed. Trainers see the coming ones."
        canChange={useCanChange('Staff')}
        columns={['Day', 'Holiday', 'Status']}
        cells={(h) => [day(h.date), h.name, activeBadge(h.isActive)]}
        fields={(h) => (
          <>
            <Field label="Day" name="date" type="date" defaultValue={h?.date} required autoFocus />
            <Field label="Name" name="name" defaultValue={h?.name} required />
            <Active value={h?.isActive} label="Active: shown to trainers" />
          </>
        )}
      />
    </>
  )
}
