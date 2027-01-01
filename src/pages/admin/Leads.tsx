import { Link } from 'react-router'
import Manage from '../Manage'
import { Badge, Choice, day, Field, useCanChange, useOptions, words } from './fields'

const open = ['New', 'Contacted', 'FollowUp', 'VisitScheduled', 'TrialScheduled', 'Negotiation']

export interface Lead {
  id: number
  fullName: string
  phone: string | null
  email: string | null
  branchId: number | null
  branchName: string | null
  interestedIn: string | null
  source: string
  status: string
  employeeId: number | null
  employeeName: string | null
  followUpOn: string | null
  notes: string | null
  lostReason: string | null
  createdOn: string
}

export default function Leads() {
  const { options, blocked } = useOptions()
  const canAddMembers = useCanChange('Members')
  return (
    <Manage<Lead>
      title="Leads"
      noun="lead"
      path="admin/leads"
      intro="People who may join. The most urgent follow-up is on top. Make member turns a lead into a member."
      canChange={useCanChange('Leads')}
      blocked={blocked}
      columns={['Name', 'Phone', 'Interested in', 'Source', 'Assigned to', 'Follow up on', 'Since', 'Status']}
      cells={(l) => [
        l.fullName, l.phone ?? l.email, l.interestedIn, words(l.source), l.employeeName,
        l.followUpOn && (options && l.followUpOn <= options.today ? <Badge tone="warn">Due: {day(l.followUpOn)}</Badge> : day(l.followUpOn)),
        day(l.createdOn),
        l.status === 'Lost'
          ? <Badge tone="off">Lost: {l.lostReason}</Badge>
          : <Badge tone={l.status === 'Converted' ? 'good' : 'warn'}>{words(l.status)}</Badge>,
      ]}
      canEdit={(l) => l.status !== 'Converted'}
      actions={(l) => canAddMembers && open.includes(l.status) && (
        <Link to="../members?add" state={l} aria-label={`Make ${l.fullName} a member`}>Make member</Link>
      )}
      fields={(l) => (
        <>
          <Field label="Full name" name="fullName" defaultValue={l?.fullName} required autoFocus />
          <Field label="Phone" name="phone" type="tel" defaultValue={l?.phone ?? ''} />
          <Field label="Email (optional with a phone number)" name="email" type="email" defaultValue={l?.email ?? ''} />
          <Field label="Interested in (optional)" name="interestedIn" defaultValue={l?.interestedIn ?? ''} />
          <Choice label="Branch" name="branchId" options={options?.branches} value={l?.branchId} valueName={l?.branchName} none="Any branch" />
          <Choice label="How they found you" name="source" options={['WalkIn', 'Phone', 'Website', 'SocialMedia', 'Referral', 'Other']} value={l?.source ?? 'WalkIn'} />
          <Choice label="Assigned to" name="employeeId" options={options?.staff} value={l?.employeeId} valueName={l?.employeeName} none="Nobody yet" />
          <Choice label="Status" name="status" options={[...open, 'Lost']} value={l?.status ?? 'New'} />
          <Field label="Follow up on (optional)" name="followUpOn" type="date" defaultValue={l ? l.followUpOn ?? '' : options?.today} />
          <Field label="Why lost, if lost" name="lostReason" defaultValue={l?.lostReason ?? ''} />
          <label className="wide">
            Notes (optional)
            <textarea name="notes" rows={3} maxLength={2000} defaultValue={l?.notes ?? ''} />
          </label>
        </>
      )}
    />
  )
}
