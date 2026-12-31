import { useSearchParams } from 'react-router'
import { api } from '../../api'
import Manage, { useList } from '../Manage'
import { Active, activeBadge, Badge, Choice, day, Field, methodName, methods, money, Tabs, useCanChange, useOptions } from './fields'

interface MembershipPlan {
  id: number
  name: string
  description: string | null
  durationMonths: number
  price: number
  freezeDays: number
  isActive: boolean
}

export function MembershipPlans() {
  return (
    <Manage<MembershipPlan>
      title="Membership plans"
      noun="plan"
      path="admin/membership-plans"
      intro="What members can buy. A new price does not change memberships already sold."
      canChange={useCanChange('MembershipPlans')}
      columns={['Name', 'Months', 'Price', 'Freeze days', 'Description', 'Status']}
      cells={(p) => [p.name, p.durationMonths, money(p.price), p.freezeDays, p.description, activeBadge(p.isActive)]}
      fields={(p) => (
        <>
          <Field label="Plan name" name="name" defaultValue={p?.name} required autoFocus />
          <Field label="Length in months" name="durationMonths" type="number" min={1} max={120} defaultValue={p?.durationMonths ?? 1} required />
          <Field label="Price" name="price" type="number" min={0} max={999999999} step="0.01" defaultValue={p?.price} required />
          <Field label="Freeze days given back, at most" name="freezeDays" type="number" min={0} max={365} defaultValue={p?.freezeDays ?? 0} required />
          <Field label="Description (optional)" name="description" defaultValue={p?.description ?? ''} />
          <Active value={p?.isActive} label="Active: on sale" />
        </>
      )}
    />
  )
}

interface Membership {
  id: number
  memberName: string
  memberCode: string
  planName: string
  startDate: string
  endDate: string
  price: number
  status: 'Active' | 'Frozen' | 'Cancelled'
  frozenOn: string | null
  freezeReason: string | null
}

export function Memberships() {
  const { options, blocked } = useOptions('members', 'plans')
  // A renewal link brings the member and the first free day.
  const [params] = useSearchParams()

  function status(m: Membership) {
    if (m.status === 'Frozen' && m.frozenOn) return <Badge tone="off">Frozen since {day(m.frozenOn)}</Badge>
    if (m.status !== 'Active') return <Badge tone="off">{m.status}</Badge>
    if (options && m.endDate < options.today) return <Badge tone="warn">Ended</Badge>
    if (options && m.startDate > options.today) return <Badge tone="off">Not started</Badge>
    return <Badge tone="good">Active</Badge>
  }

  return (
    <Manage<Membership>
      title="Memberships"
      noun="membership"
      path="admin/memberships"
      intro="Selling a membership also creates its invoice. Cancelling one also cancels its invoice if nothing was paid. It does not refund payments. Making a frozen one active again gives its frozen days back, up to the plan's limit."
      canChange={useCanChange('Payments')}
      blocked={blocked}
      addLabel="Sell membership"
      columns={['Member', 'Code', 'Plan', 'Starts', 'Ends', 'Price', 'Status']}
      cells={(m) => [m.memberName, m.memberCode, m.planName, day(m.startDate), day(m.endDate), money(m.price), status(m)]}
      fields={(m) => m ? (
        <>
          <p className="wide"><strong>{m.memberName}</strong>, {m.planName}, from {day(m.startDate)}</p>
          <Field label="Ends on" name="endDate" type="date" min={m.startDate} defaultValue={m.endDate} required />
          <Choice label="Status" name="status" options={['Active', 'Frozen', 'Cancelled']} value={m.status} />
          <Field label="Reason, if frozen (optional)" name="freezeReason" defaultValue={m.freezeReason ?? ''} />
        </>
      ) : (
        <>
          <Choice label="Member" name="memberId" options={options?.members} value={params.get('member') && Number(params.get('member'))} />
          <Choice
            label="Plan" name="membershipPlanId"
            options={options?.plans.map((p) => ({ id: p.id, name: `${p.name}: ${money(p.price)}, ${p.durationMonths} mo` }))}
          />
          <Field label="Starts on" name="startDate" type="date" defaultValue={params.get('start') ?? options?.today} required />
          <Field label="Discount (optional)" name="discount" type="number" min={0} step="0.01" />
          <Field label="Tax (empty uses the gym's rate)" name="tax" type="number" min={0} step="0.01" />
          <Field label="Paid now (empty if unpaid)" name="paidNow" type="number" min={0} step="0.01" />
          <Choice label="Paid by" name="method" options={methods} value="Cash" />
          <Field label="Payment reference (optional)" name="reference" />
        </>
      )}
    />
  )
}

interface Invoice {
  id: number
  invoiceNumber: string
  memberName: string
  issuedOn: string
  total: number
  paid: number
  refunded: number
  isCancelled: boolean
}

const paymentTabs = <Tabs links={[['../payments', 'Invoices'], ['../payments/refunds', 'Refunds']]} />

export function Payments() {
  const due = (i: Invoice) => (i.isCancelled ? 0 : Math.round((i.total - i.paid) * 100) / 100)
  return (
    <>
      {paymentTabs}
      <Manage<Invoice>
        title="Payments"
        noun="payment"
        path="admin/invoices"
        intro="Invoices come from memberships you sell. Record each payment when you receive it."
        canChange={useCanChange('Payments')}
        addLabel={null}
        editLabel="Record payment"
        canEdit={(i) => due(i) > 0}
        columns={['Invoice', 'Member', 'Issued', 'Total', 'Paid', 'Refunded', 'Due', 'Status']}
        cells={(i) => [
          i.invoiceNumber, i.memberName, day(i.issuedOn), money(i.total), money(i.paid), i.refunded > 0 && money(i.refunded), money(due(i)),
          i.isCancelled ? <Badge tone="off">Cancelled</Badge> : due(i) > 0 ? <Badge tone="warn">Due</Badge> : <Badge tone="good">Paid</Badge>,
        ]}
        fields={(i) => i && (
          <>
            <p className="wide"><strong>{i.invoiceNumber}</strong>, {i.memberName}: {money(due(i))} due</p>
            <Field label="Amount" name="amount" type="number" min={0.01} max={due(i)} step="0.01" defaultValue={due(i)} required autoFocus />
            <Choice label="Paid by" name="method" options={methods} value="Cash" />
            <Field label="Reference (optional)" name="reference" />
          </>
        )}
        save={(body, i) => api.save('admin/payments', null, { ...(body as object), invoiceId: i!.id })}
        actions={(i, run) => !i.isCancelled && i.paid === 0 && i.total > 0 && (
          <button
            type="button" className="quiet" aria-label={`Cancel invoice ${i.invoiceNumber}`}
            onClick={() => confirm(`Cancel invoice ${i.invoiceNumber}? Its membership is cancelled too. This cannot be undone.`) && run(() => api.put(`admin/invoices/${i.id}/cancel`))}
          >
            Cancel invoice
          </button>
        )}
      />
    </>
  )
}

interface Refund {
  id: number
  invoiceNumber: string
  memberName: string
  amount: number
  method: string
  reason: string
  refundedAt: string
  refundedBy: string
}

export function Refunds() {
  const invoices = useList<Invoice>('admin/invoices')
  const refundable = invoices.items?.filter((i) => i.paid > i.refunded)
  return (
    <>
      {paymentTabs}
      <Manage<Refund>
        title="Refunds"
        noun="refund"
        path="admin/refunds"
        intro="Money given back to members. It lowers the income in reports. To end the membership too, cancel it under Memberships."
        canChange={useCanChange('Payments')}
        blocked={invoices.error || (!refundable && 'Loading…') || (refundable?.length === 0 && 'There is no payment to refund.')}
        columns={['Invoice', 'Member', 'Amount', 'Paid back by', 'Reason', 'Date', 'Recorded by']}
        cells={(r) => [r.invoiceNumber, r.memberName, money(r.amount), methodName(r.method), r.reason, day(r.refundedAt), r.refundedBy]}
        canEdit={() => false}
        save={async (body) => {
          await api.save('admin/refunds', null, body)
          await invoices.reload()
        }}
        fields={() => (
          <>
            <Choice
              label="Invoice" name="invoiceId"
              options={refundable?.map((i) => ({ id: i.id, name: `${i.invoiceNumber}, ${i.memberName}: up to ${money(i.paid - i.refunded)}` }))}
            />
            <Field label="Amount" name="amount" type="number" min={0.01} step="0.01" required />
            <Choice label="Paid back by" name="method" options={methods} value="Cash" />
            <Field label="Reason" name="reason" required />
          </>
        )}
      />
    </>
  )
}
