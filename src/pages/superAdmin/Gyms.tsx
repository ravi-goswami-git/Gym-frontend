import { Link } from 'react-router'
import { api, type Gym, type Plan } from '../../api'
import { Active, Badge, Choice, day, Field } from '../admin/fields'
import Manage, { text, useList } from '../Manage'

export const gymStatus = (g: Gym) =>
  g.isPending ? <Badge tone="warn">Waiting for approval</Badge>
    : !g.isActive ? <Badge tone="off">Suspended</Badge>
      : g.isTrial ? <Badge tone="good">Trial</Badge> : <Badge tone="good">Active</Badge>

export default function Gyms() {
  const plans = useList<Plan>('super-admin/plans')

  return (
    <Manage<Gym>
      title="Gyms"
      noun="gym"
      path="super-admin/gyms"
      intro={
        <>
          Each gym gets its own database and gym code. After adding one, add its first <Link to="../tenant-admins">tenant admin</Link>.
          Suspending a gym signs out all its people at once. Its data is kept.
        </>
      }
      blocked={
        plans.error ||
        (plans.items?.some((p) => p.isActive) === false && (
          <>Every gym needs a plan. <Link to="../plans">Add a platform plan</Link> first.</>
        )) ||
        (!plans.items && 'Loading plans…')
      }
      columns={['Name', 'Gym code', 'Plan', 'Plan expires', 'Branches', 'Members', 'Contact', 'Status']}
      cells={(g) => [
        g.name, g.slug, g.planName, g.planExpiresOn ? day(g.planExpiresOn) : 'No date', `${g.branches} of ${g.maxBranches}`, `${g.members} of ${g.maxMembers}`,
        g.email ?? g.phone ?? 'None', gymStatus(g),
      ]}
      actions={(g, run) => g.isPending ? (
        <button type="button" className="quiet" aria-label={`Approve ${g.name}`} onClick={() => run(() => api.save('super-admin/gyms', g.id, { ...g, isActive: true }))}>
          Approve
        </button>
      ) : <Link to={`../tenant-admins?gym=${g.id}`} aria-label={`Tenant admins of ${g.name}`}>Tenant admins</Link>}
      fields={(gym) => (
        <>
          <Field label="Gym name" name="name" defaultValue={gym?.name} required autoFocus />
          {!gym && <Field label="First branch" name="firstBranch" defaultValue="Main branch" required />}
          <Choice
            label="Platform plan" name="platformPlanId" options={plans.items?.filter((p) => p.isActive)}
            value={gym?.platformPlanId} valueName={gym?.planName}
          />
          <Field label="Plan expires on (optional, a reminder only)" name="planExpiresOn" type="date" defaultValue={gym?.planExpiresOn ?? ''} />
          <Field label="Email (optional)" name="email" type="email" defaultValue={gym?.email ?? ''} />
          <Field label="Phone (optional)" name="phone" type="tel" defaultValue={gym?.phone ?? ''} />
          <Field label="Address (optional)" name="address" defaultValue={gym?.address ?? ''} />
          <Field label="Time zone" name="timeZone" defaultValue={gym?.timeZone ?? 'Asia/Kolkata'} required />
          <label className="check wide"><input name="isTrial" type="checkbox" defaultChecked={gym?.isTrial ?? false} />On a free trial</label>
          <Active value={gym?.isActive} label="Active: its people can sign in" />
        </>
      )}
      toBody={(values) => ({
        name: text(values, 'name'),
        firstBranch: text(values, 'firstBranch'),
        platformPlanId: Number(values.get('platformPlanId')),
        planExpiresOn: text(values, 'planExpiresOn'),
        email: text(values, 'email'),
        phone: text(values, 'phone'),
        address: text(values, 'address'),
        timeZone: text(values, 'timeZone'),
        isTrial: values.has('isTrial'),
        isActive: values.has('isActive'),
      })}
    />
  )
}
