import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { api, endsIn } from '../../api'
import Manage from '../Manage'
import type { Lead } from './Leads'
import { Active, activeBadge, Badge, Choice, day, Field, Tabs, time, useCanChange, useOptions } from './fields'

interface Branch {
  id: number
  name: string
  address: string | null
  phone: string | null
  isActive: boolean
}

export function Branches() {
  return (
    <Manage<Branch>
      title="Branches"
      noun="branch"
      path="admin/branches"
      intro="The places your gym operates from. Your platform plan sets how many can be active."
      canChange={useCanChange('Branches')}
      columns={['Name', 'Address', 'Phone', 'Status']}
      cells={(b) => [b.name, b.address, b.phone, activeBadge(b.isActive)]}
      fields={(b) => (
        <>
          <Field label="Branch name" name="name" defaultValue={b?.name} required autoFocus />
          <Field label="Phone (optional)" name="phone" type="tel" defaultValue={b?.phone ?? ''} />
          <Field label="Address (optional)" name="address" defaultValue={b?.address ?? ''} wide />
          <Active value={b?.isActive} label="Active: open for members" />
        </>
      )}
    />
  )
}

interface Trainer {
  id: number
  fullName: string
  branchId: number
  branchName: string
  email: string | null
  phone: string | null
  specialization: string | null
  qualifications: string | null
  workingHours: string | null
  hasLogin: boolean
  monthlySalary: number | null
  joinedOn: string
  isActive: boolean
}

export function Trainers() {
  const { options, blocked } = useOptions('branches')
  return (
    <Manage<Trainer>
      title="Trainers"
      noun="trainer"
      path="admin/trainers"
      intro="Trainers take classes and look after members. With a login, they can check in, read news, ask for leave and see holidays."
      canChange={useCanChange('Trainers')}
      blocked={blocked}
      columns={['Name', 'Specialization', 'Branch', 'Working hours', 'Phone', 'Joined', 'Login', 'Status']}
      cells={(t) => [t.fullName, t.specialization, t.branchName, t.workingHours, t.phone, day(t.joinedOn), t.hasLogin ? 'Yes' : 'No', activeBadge(t.isActive)]}
      fields={(t) => (
        <>
          <Field label="Full name" name="fullName" defaultValue={t?.fullName} required autoFocus />
          <Choice label="Branch" name="branchId" options={options?.branches} value={t?.branchId} valueName={t?.branchName} />
          <Field label="Specialization (optional)" name="specialization" defaultValue={t?.specialization ?? ''} />
          <Field label="Qualifications (optional)" name="qualifications" defaultValue={t?.qualifications ?? ''} />
          <Field label="Working days and hours (optional)" name="workingHours" defaultValue={t?.workingHours ?? ''} />
          <Field label="Phone (optional)" name="phone" type="tel" defaultValue={t?.phone ?? ''} />
          <Field label="Email (needed for a login)" name="email" type="email" autoComplete="off" defaultValue={t?.email ?? ''} />
          <Field label="Monthly salary (optional)" name="monthlySalary" type="number" min={0} step="0.01" defaultValue={t?.monthlySalary ?? ''} />
          <Field label="Joined on" name="joinedOn" type="date" defaultValue={t?.joinedOn ?? options?.today} required />
          <Field
            label={t?.hasLogin ? 'New temporary password (leave empty to keep the current one)' : 'Temporary password (only to give a login)'}
            name="password" type="password" minLength={8} maxLength={128} autoComplete="new-password"
          />
          <Active value={t?.isActive} label="Active: can sign in and be given classes and members" />
        </>
      )}
    />
  )
}

interface Member {
  id: number
  memberCode: string
  fullName: string
  email: string
  phone: string | null
  isActive: boolean
  branchId: number
  branchName: string
  trainerId: number | null
  trainerName: string | null
  gender: string | null
  dateOfBirth: string | null
  heightCm: number | null
  address: string | null
  emergencyContactName: string | null
  emergencyContactPhone: string | null
  medicalNotes: string | null
  fitnessGoal: string | null
  preferredTime: string | null
  joinedOn: string
  membershipEndsOn: string | null
  membershipStatus: 'Active' | 'Frozen' | null
}

export function Members() {
  const { options, blocked } = useOptions('branches')
  const navigate = useNavigate()
  // Set by Make member on the Leads page.
  const lead = useLocation().state as Lead | null

  function membership(m: Member) {
    if (!m.membershipEndsOn) return <Badge tone="off">None</Badge>
    if (!options) return null
    const daysLeft = Math.round((Date.parse(m.membershipEndsOn) - Date.parse(options.today)) / 86_400_000)
    if (daysLeft < 0) return <Badge tone="warn">Expired</Badge>
    if (m.membershipStatus === 'Frozen') return <Badge tone="off">Frozen</Badge>
    return daysLeft <= 7 ? <Badge tone="warn">{endsIn(daysLeft)}</Badge> : <Badge tone="good">Active</Badge>
  }

  return (
    <Manage<Member>
      title="Members"
      noun="member"
      path="admin/members"
      intro="Everyone who trains here. Each member gets a login with a temporary password."
      canChange={useCanChange('Members')}
      blocked={blocked}
      columns={['Name', 'Code', 'Phone', 'Branch', 'Trainer', 'Membership', 'Expires on', 'Status']}
      cells={(m) => [<Link key="name" to={`../members/${m.id}`}>{m.fullName}</Link>, m.memberCode, m.phone, m.branchName, m.trainerName, membership(m), m.membershipEndsOn && day(m.membershipEndsOn), activeBadge(m.isActive)]}
      save={async (body, m) => {
        await api.save('admin/members', m?.id ?? null, body)
        if (lead) navigate('../members', { replace: true })
      }}
      fields={(m) => (
        <>
          {!m && lead && <input type="hidden" name="leadId" value={lead.id} />}
          <Field label="Full name" name="fullName" defaultValue={m ? m.fullName : lead?.fullName} required autoFocus />
          <Field label="Email, used to sign in" name="email" type="email" defaultValue={m ? m.email : lead?.email ?? ''} required autoComplete="off" />
          <Field label="Phone (optional)" name="phone" type="tel" defaultValue={(m ?? lead)?.phone ?? ''} />
          <Field
            label={m ? 'New temporary password (empty keeps the current one)' : 'Temporary password, at least 8 characters'}
            name="password" type="password" required={!m} minLength={8} maxLength={128} autoComplete="new-password"
          />
          <Choice label="Branch" name="branchId" options={options?.branches} value={(m ?? lead)?.branchId} valueName={(m ?? lead)?.branchName} />
          <Choice label="Trainer" name="trainerId" options={options?.trainers} value={m?.trainerId} valueName={m?.trainerName} none="No trainer" />
          <Field label="Joined on" name="joinedOn" type="date" defaultValue={m?.joinedOn ?? options?.today} required />
          <Choice label="Gender" name="gender" options={['Male', 'Female', 'Other']} value={m?.gender} none="Not given" />
          <Field label="Date of birth (optional)" name="dateOfBirth" type="date" max={options?.today} defaultValue={m?.dateOfBirth ?? ''} />
          <Field label="Height in cm (optional)" name="heightCm" type="number" min={30} max={300} step="0.1" defaultValue={m?.heightCm ?? ''} />
          <Field label="Fitness goal (optional)" name="fitnessGoal" defaultValue={m ? m.fitnessGoal ?? '' : lead?.interestedIn ?? ''} />
          <Field label="Preferred training time (optional)" name="preferredTime" defaultValue={m?.preferredTime ?? ''} />
          <Field label="Emergency contact (optional)" name="emergencyContactName" defaultValue={m?.emergencyContactName ?? ''} />
          <Field label="Emergency phone (optional)" name="emergencyContactPhone" type="tel" defaultValue={m?.emergencyContactPhone ?? ''} />
          <Field label="Address (optional)" name="address" defaultValue={m?.address ?? ''} wide />
          <label className="wide">
            Medical notes (optional)
            <textarea name="medicalNotes" rows={2} maxLength={2000} defaultValue={m?.medicalNotes ?? ''} />
          </label>
          <Active value={m?.isActive} label="Active: can sign in and check in" />
        </>
      )}
    />
  )
}

interface Visit {
  id: number
  memberName: string
  memberCode: string
  branchName: string
  checkInAt: string
  checkOutAt: string | null
  hasMembership: boolean
}

const checkInTabs = <Tabs links={[['../check-ins', 'Check-ins'], ['../check-ins/refused', 'Refused']]} />

export function Attendance() {
  const { options, blocked } = useOptions('branches', 'members')
  const [date, setDate] = useState('')
  return (
    <>
      {checkInTabs}
      <Manage<Visit>
        title="Check-ins"
        noun="check-in"
        path="admin/attendance"
        query={date && `?day=${date}`}
        intro="Who came in, by day. A member without a valid membership is refused."
        canChange={useCanChange('Attendance')}
        blocked={blocked}
        addLabel="Check in a member"
        canEdit={() => false}
        columns={['Member', 'Code', 'Branch', 'In', 'Out', 'Membership']}
        cells={(v) => [
          v.memberName, v.memberCode, v.branchName, time(v.checkInAt), v.checkOutAt && time(v.checkOutAt),
          v.hasMembership ? <Badge tone="good">Valid</Badge> : <Badge tone="warn">Not valid</Badge>,
        ]}
        tools={
          <label className="inline">
            Day
            <input type="date" value={date || (options?.today ?? '')} max={options?.today} onChange={(e) => setDate(e.target.value)} />
          </label>
        }
        fields={() => (
          <>
            <Choice label="Member" name="memberId" options={options?.members} />
            <Choice label="Branch" name="branchId" options={options?.branches} value={options?.branches.length === 1 ? options.branches[0].id : null} />
          </>
        )}
        actions={(v, run) => !v.checkOutAt && (
          <button type="button" className="quiet" aria-label={`Check out ${v.memberName}`} onClick={() => run(() => api.put(`admin/attendance/${v.id}/check-out`))}>
            Check out
          </button>
        )}
      />
    </>
  )
}

interface Refusal {
  id: number
  memberName: string
  memberCode: string
  branchName: string
  at: string
  reason: string
}

export function RefusedEntries() {
  return (
    <>
      {checkInTabs}
      <Manage<Refusal>
        title="Refused entries"
        noun="refusal"
        path="admin/attendance/refused"
        intro="Members who were turned away at the desk, newest first."
        canChange={false}
        columns={['Member', 'Code', 'Branch', 'Day', 'Time', 'Reason']}
        cells={(r) => [r.memberName, r.memberCode, r.branchName, day(r.at), time(r.at), r.reason]}
      />
    </>
  )
}
