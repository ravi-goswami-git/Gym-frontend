import '../../styles/Admins.scss'
import { Link } from 'react-router'
import type { Admin, AdminRole, Gym, Plan } from '../../api'
import { Active, Choice, Field } from '../admin/fields'
import Manage, { text, useList } from '../Manage'

export default function Admins() {
  const gyms = useList<Gym>('super-admin/gyms')
  const roles = useList<AdminRole>('super-admin/roles')
  const plans = useList<Plan>('super-admin/plans')

  const hasGym = !!gyms.items?.length
  const steps = [
    { to: '/super-admin/plans', label: 'Add a platform plan', why: 'Every gym needs one.', done: hasGym || !!plans.items?.some((p) => p.isActive) },
    { to: '/super-admin/gyms', label: 'Add a gym', why: 'Every Admin belongs to one.', done: hasGym },
    { to: '/super-admin/roles', label: 'Add a role', why: 'It decides what the Admin can do.', done: !!roles.items?.length },
  ]
  const next = steps.find((step) => !step.done)

  return (
    <Manage<Admin>
      title="Admins"
      noun="Admin"
      path="super-admin/admins"
      intro={<>People who run a gym. What each one can do comes from their <Link to="/super-admin/roles">role</Link>.</>}
      blocked={
        gyms.error || roles.error || plans.error ||
        ((!gyms.items || !roles.items || !plans.items) && 'Loading gyms and roles…') ||
        (next && (
          <>
            <strong>Before you can add an Admin</strong>
            <ol className="steps">
              {steps.map((step) => (
                <li key={step.to} className={step.done ? 'done' : undefined}>
                  {step === next ? <Link to={step.to}>{step.label}</Link> : <span>{step.label}</span>}
                  <small>{step.done ? 'Done' : step.why}</small>
                </li>
              ))}
              <li><span>Come back here and choose Add Admin</span></li>
            </ol>
          </>
        ))
      }
      columns={['Name', 'Email', 'Gym', 'Role', 'Status']}
      cells={(a) => [a.fullName, a.email, a.gymName, a.roleName ?? 'No access', a.isActive ? 'Active' : 'Suspended']}
      fields={(admin) => (
        <>
          <Field label="Full name" name="fullName" defaultValue={admin?.fullName} required autoFocus />
          <Field label="Email, used to sign in" name="email" type="email" defaultValue={admin?.email} required autoComplete="off" />
          <Field label="Phone (optional)" name="phone" type="tel" defaultValue={admin?.phone ?? ''} />
          {admin ? <p>Gym: <strong>{admin.gymName}</strong></p> : <Choice label="Gym" name="gymId" options={gyms.items ?? []} />}
          <Choice label="Role" name="adminRoleId" options={roles.items ?? []} value={admin?.adminRoleId} />
          <Field
            label={admin ? 'New temporary password (leave empty to keep the current one)' : 'Temporary password, at least 8 characters'}
            name="password" type="password" required={!admin} minLength={8} maxLength={128} autoComplete="new-password"
          />
          <p>The Admin must replace a temporary password at the next sign-in.</p>
          <Active value={admin?.isActive} label="Active: can sign in" />
        </>
      )}
      toBody={(values, admin) => ({
        fullName: text(values, 'fullName'),
        email: text(values, 'email'),
        phone: text(values, 'phone'),
        gymId: admin?.gymId ?? Number(values.get('gymId')),
        adminRoleId: Number(values.get('adminRoleId')),
        password: values.get('password') || null,
        isActive: values.has('isActive'),
      })}
    />
  )
}
