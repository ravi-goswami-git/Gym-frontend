import { Link } from 'react-router'
import type { Admin, AdminRole } from '../../api'
import { useAuth } from '../../auth'
import { Active, activeBadge, Choice, Field } from '../admin/fields'
import Manage, { useList } from '../Manage'

/** The fields of a person who runs a gym: an Admin or a tenant admin. */
export function PersonFields({ person }: { person: Admin | null }) {
  return (
    <>
      <Field label="Full name" name="fullName" defaultValue={person?.fullName} required autoFocus />
      <Field label="Email, used to sign in" name="email" type="email" defaultValue={person?.email} required autoComplete="off" />
      <Field label="Phone (optional)" name="phone" type="tel" defaultValue={person?.phone ?? ''} />
      <Field
        label={person ? 'New temporary password (leave empty to keep the current one)' : 'Temporary password, at least 8 characters'}
        name="password" type="password" required={!person} minLength={8} maxLength={128} autoComplete="new-password"
      />
    </>
  )
}

export default function Admins() {
  const { user } = useAuth()
  const roles = useList<AdminRole>('admin/roles')
  return (
    <Manage<Admin>
      title="Admins"
      noun="Admin"
      path="admin/admins"
      intro={
        <>
          People who help you run the gym. What each one can do comes from their <Link to="../roles">role</Link>.
          They sign in with the gym code <strong>{user?.gymSlug}</strong> and must replace a temporary password.
        </>
      }
      blocked={
        roles.error || (!roles.items && 'Loading roles…') ||
        (roles.items?.length === 0 && <>First <Link to="../roles?add">add a role</Link>.</>)
      }
      columns={['Name', 'Email', 'Phone', 'Role', 'Status']}
      cells={(a) => [a.fullName, a.email, a.phone, a.roleName ?? 'No access', activeBadge(a.isActive)]}
      fields={(a) => (
        <>
          <PersonFields person={a} />
          <Choice label="Role" name="adminRoleId" options={roles.items ?? []} value={a?.adminRoleId} />
          <Active value={a?.isActive} label="Active: can sign in" />
        </>
      )}
    />
  )
}
