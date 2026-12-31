import type { Plan } from '../../api'
import { Active, Field, money } from '../admin/fields'
import Manage, { text } from '../Manage'

export default function Plans() {
  return (
    <Manage<Plan>
      title="Platform plans"
      noun="plan"
      path="super-admin/plans"
      intro="What a gym pays you for, and how large it can grow."
      columns={['Name', 'Per month', 'Per quarter', 'Per year', 'Branches', 'Members', 'Status']}
      cells={(p) => [p.name, money(p.monthlyPrice), p.quarterlyPrice !== null && money(p.quarterlyPrice), p.annualPrice !== null && money(p.annualPrice), p.maxBranches, p.maxMembers, p.isActive ? 'Offered' : 'Not offered']}
      fields={(plan) => (
        <>
          <Field label="Plan name" name="name" defaultValue={plan?.name} required autoFocus />
          <Field label="Price per month" name="monthlyPrice" type="number" min={0} max={999999999} step="0.01" defaultValue={plan?.monthlyPrice} required />
          <Field label="Price per quarter (optional)" name="quarterlyPrice" type="number" min={0} max={999999999} step="0.01" defaultValue={plan?.quarterlyPrice ?? ''} />
          <Field label="Price per year (optional)" name="annualPrice" type="number" min={0} max={999999999} step="0.01" defaultValue={plan?.annualPrice ?? ''} />
          <Field label="Most branches" name="maxBranches" type="number" min={1} max={2147483647} defaultValue={plan?.maxBranches ?? 1} required />
          <Field label="Most members" name="maxMembers" type="number" min={1} max={2147483647} defaultValue={plan?.maxMembers ?? 100} required />
          <Active value={plan?.isActive} label="Offered to new gyms" />
        </>
      )}
      toBody={(values) => ({
        name: text(values, 'name'),
        monthlyPrice: Number(values.get('monthlyPrice')),
        quarterlyPrice: text(values, 'quarterlyPrice'),
        annualPrice: text(values, 'annualPrice'),
        maxBranches: Number(values.get('maxBranches')),
        maxMembers: Number(values.get('maxMembers')),
        isActive: values.has('isActive'),
      })}
    />
  )
}
