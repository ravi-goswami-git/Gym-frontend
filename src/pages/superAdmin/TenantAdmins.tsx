import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { Admin, Gym } from '../../api'
import Select from '../../Select'
import { Active, activeBadge } from '../admin/fields'
import Manage, { useList } from '../Manage'
import { PersonFields } from '../tenantAdmin/Admins'

export default function TenantAdmins() {
  const gyms = useList<Gym>('super-admin/gyms')
  // The Gyms page links here with the gym already chosen.
  const [params] = useSearchParams()
  const [chosen, setChosen] = useState(params.get('gym'))

  const approved = gyms.items?.filter((g) => !g.isPending)
  const gym = approved?.find((g) => String(g.id) === chosen) ?? approved?.[0]
  if (!gym)
    return (
      <>
        <h1>Tenant admins</h1>
        {gyms.error ? <p className="error" role="alert">{gyms.error}</p>
          : approved ? <p className="notice">Every tenant admin belongs to a gym. First <Link to="../gyms?add">add a gym</Link>.</p>
            : <p role="status">Loading…</p>}
      </>
    )

  return (
    <Manage<Admin>
      // Another gym starts with a new page, so an open form cannot save to the wrong gym.
      key={gym.id}
      title="Tenant admins"
      noun="tenant admin"
      path={`super-admin/gyms/${gym.id}/tenant-admins`}
      intro={
        <>
          The people who run <strong>{gym.name}</strong>. They can do everything in the gym, and they add its Admins and roles.
          They sign in with the gym code <strong>{gym.slug}</strong> and must replace a temporary password.
        </>
      }
      tools={<Select label="Gym" options={approved!} value={gym.id} onChange={setChosen} />}
      columns={['Name', 'Email', 'Phone', 'Status']}
      cells={(a) => [a.fullName, a.email, a.phone, activeBadge(a.isActive)]}
      fields={(a) => (
        <>
          <PersonFields person={a} />
          <Active value={a?.isActive} label="Active: can sign in" />
        </>
      )}
    />
  )
}
