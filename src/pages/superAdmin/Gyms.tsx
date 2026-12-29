import { Link } from 'react-router'
import type { Gym, Plan } from '../../api'
import { Active, Choice, Field } from '../admin/fields'
import Manage, { text, useList } from '../Manage'

export default function Gyms() {
  const plans = useList<Plan>('super-admin/plans')

  return (
    <Manage<Gym>
      title="Gyms"
      noun="gym"
      path="super-admin/gyms"
      intro={
        <>
          To add a person who runs a gym, go to <Link to="/super-admin">Admins</Link> and choose Add Admin.
          Suspending a gym signs out its Admins and members at once. Its data is kept.
        </>
      }
      blocked={
        plans.error ||
        (plans.items?.some((p) => p.isActive) === false && (
          <>Every gym needs a plan. <Link to="/super-admin/plans">Add a platform plan</Link> first.</>
        )) ||
        (!plans.items && 'Loading plans…')
      }
      columns={['Name', 'Plan', 'Plan expires', 'Contact', 'Status']}
      cells={(g) => [
        g.name, g.planName, g.planExpiresOn ?? 'No date', g.email ?? g.phone ?? 'None', g.isActive ? 'Active' : 'Suspended',
      ]}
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
        isActive: values.has('isActive'),
      })}
    />
  )
}
