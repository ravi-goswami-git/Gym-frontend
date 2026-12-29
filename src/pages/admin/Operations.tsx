import Manage from '../Manage'
import { Badge, Choice, day, Field, money, useCanChange, useOptions, words } from './fields'

interface Item {
  id: number
  name: string
  branchId: number
  branchName: string
  serialNumber: string | null
  purchasedOn: string | null
  purchaseCost: number | null
  status: 'Working' | 'UnderMaintenance' | 'Retired'
}

const tone = { Working: 'good', UnderMaintenance: 'warn', Retired: 'off' } as const

export function Equipment() {
  const { options, blocked } = useOptions('branches')
  return (
    <Manage<Item>
      title="Equipment"
      noun="equipment"
      path="admin/equipment"
      intro="Machines and gear in each branch, and whether they work."
      canChange={useCanChange('Equipment')}
      blocked={blocked}
      columns={['Name', 'Branch', 'Serial number', 'Bought', 'Cost', 'Status']}
      cells={(e) => [
        e.name, e.branchName, e.serialNumber, e.purchasedOn && day(e.purchasedOn), e.purchaseCost !== null && money(e.purchaseCost),
        <Badge key="status" tone={tone[e.status]}>{words(e.status)}</Badge>,
      ]}
      fields={(e) => (
        <>
          <Field label="Name" name="name" defaultValue={e?.name} required autoFocus />
          <Choice label="Branch" name="branchId" options={options?.branches} value={e?.branchId} valueName={e?.branchName} />
          <Field label="Serial number (optional)" name="serialNumber" defaultValue={e?.serialNumber ?? ''} />
          <Choice label="Status" name="status" options={Object.keys(tone)} value={e?.status ?? 'Working'} />
          <Field label="Bought on (optional)" name="purchasedOn" type="date" defaultValue={e?.purchasedOn ?? ''} />
          <Field label="Cost (optional)" name="purchaseCost" type="number" min={0} step="0.01" defaultValue={e?.purchaseCost ?? ''} />
        </>
      )}
    />
  )
}

interface Expense {
  id: number
  branchId: number | null
  branchName: string | null
  category: string
  amount: number
  spentOn: string
  description: string | null
}

export function Expenses() {
  const { options, blocked } = useOptions()
  return (
    <Manage<Expense>
      title="Expenses"
      noun="expense"
      path="admin/expenses"
      intro="What the gym spends. Reports subtract this from income."
      canChange={useCanChange('Expenses')}
      blocked={blocked}
      columns={['Category', 'Amount', 'Spent on', 'Branch', 'Description']}
      cells={(e) => [e.category, money(e.amount), day(e.spentOn), e.branchName ?? 'Whole gym', e.description]}
      fields={(e) => (
        <>
          <Choice
            label="Category" name="category" value={e?.category}
            options={['Rent', 'Salary', 'Utilities', 'Equipment', 'Maintenance', 'Marketing', 'Other']}
          />
          <Field label="Amount" name="amount" type="number" min={0.01} max={999999999} step="0.01" defaultValue={e?.amount} required />
          <Field label="Spent on" name="spentOn" type="date" defaultValue={e?.spentOn ?? options?.today} required />
          <Choice label="Branch" name="branchId" options={options?.branches} value={e?.branchId} valueName={e?.branchName} none="Whole gym" />
          <Field label="Description (optional)" name="description" defaultValue={e?.description ?? ''} wide />
        </>
      )}
    />
  )
}

interface Month {
  id: number
  month: string
  income: number
  expenses: number
  profit: number
  newMembers: number
  checkIns: number
}

export function Reports() {
  return (
    <Manage<Month>
      title="Reports"
      noun="month"
      path="admin/reports"
      intro="The last 12 months. Income counts payments in the month you received them."
      canChange={false}
      columns={['Month', 'Income', 'Expenses', 'Profit', 'New members', 'Check-ins']}
      cells={(m) => [
        new Date(`${m.month}T00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
        money(m.income), money(m.expenses), money(m.profit), m.newMembers, m.checkIns,
      ]}
    />
  )
}
