import type { Gym } from '../../api'
import { Choice, day, Field, methodName, methods, money } from '../admin/fields'
import Manage, { useList } from '../Manage'

interface GymPayment {
  id: number
  gymName: string
  cycle: string
  amount: number
  method: string
  reference: string | null
  paidOn: string
  paidUntil: string
}

export default function GymPayments() {
  const gyms = useList<Gym>('super-admin/gyms')
  const approved = gyms.items?.filter((g) => !g.isPending)
  return (
    <Manage<GymPayment>
      title="Gym payments"
      noun="payment"
      path="super-admin/payments"
      intro="What gyms paid you. Each payment extends the gym's plan and ends its trial."
      blocked={gyms.error || (!approved && 'Loading…') || (approved?.length === 0 && 'First add a gym.')}
      columns={['Gym', 'Period', 'Amount', 'Paid by', 'Reference', 'Paid on', 'Plan until']}
      cells={(p) => [p.gymName, p.cycle, money(p.amount), methodName(p.method), p.reference, day(p.paidOn), day(p.paidUntil)]}
      canEdit={() => false}
      fields={() => (
        <>
          <Choice label="Gym" name="gymId" options={approved?.map((g) => ({ id: g.id, name: `${g.name} (${g.planName})` }))} />
          <Choice label="Period" name="cycle" options={['Monthly', 'Quarterly', 'Annual']} value="Monthly" />
          <Field label="Amount (empty uses the plan's price)" name="amount" type="number" min={0} step="0.01" />
          <Choice label="Paid by" name="method" options={methods} value="BankTransfer" />
          <Field label="Reference (optional)" name="reference" />
        </>
      )}
    />
  )
}
