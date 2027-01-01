import Manage from '../Manage'
import { day, Field, useCanChange } from './fields'

interface GymSettings {
  id: number
  name: string
  email: string | null
  phone: string | null
  address: string | null
  taxPercent: number
  invoicePrefix: string
  planName: string
  planExpiresOn: string | null
  isTrial: boolean
  branches: number
  maxBranches: number
  members: number
  maxMembers: number
}

export default function Settings() {
  return (
    <Manage<GymSettings>
      title="Gym settings"
      noun="settings"
      path="admin/settings"
      intro="Your gym's details, tax and invoices. To change your platform plan, contact the platform administrator."
      canChange={useCanChange('Settings')}
      addLabel={null}
      columns={['Gym', 'Contact', 'Tax', 'Invoice numbers', 'Platform plan', 'Plan until', 'Branches', 'Members']}
      cells={(g) => [
        g.name, g.email ?? g.phone, `${g.taxPercent}%`, `${g.invoicePrefix}-00001`, g.isTrial ? `${g.planName} (trial)` : g.planName,
        g.planExpiresOn ? day(g.planExpiresOn) : 'No date', `${g.branches} of ${g.maxBranches}`, `${g.members} of ${g.maxMembers}`,
      ]}
      fields={(g) => g && (
        <>
          <Field label="Gym name" name="name" defaultValue={g.name} required autoFocus />
          <Field label="Email (optional)" name="email" type="email" defaultValue={g.email ?? ''} />
          <Field label="Phone (optional)" name="phone" type="tel" defaultValue={g.phone ?? ''} />
          <Field label="Address (optional)" name="address" defaultValue={g.address ?? ''} />
          <Field label="Tax in %, added to each sale" name="taxPercent" type="number" min={0} max={100} step="0.01" defaultValue={g.taxPercent} required />
          <Field label="Start of invoice numbers" name="invoicePrefix" defaultValue={g.invoicePrefix} maxLength={10} required />
        </>
      )}
    />
  )
}
