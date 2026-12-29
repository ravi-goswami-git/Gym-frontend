import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Select from '../../Select'
import Manage, { useList } from '../Manage'
import { Badge, Choice, day, Field, money, Tabs, useCanChange, useOptions, words } from './fields'

interface Item {
  id: number
  name: string
  branchId: number
  branchName: string
  serialNumber: string | null
  purchasedOn: string | null
  purchaseCost: number | null
  status: Status
  lastServiceOn: string | null
  nextServiceOn: string | null
}

type Status = 'Working' | 'UnderMaintenance' | 'Retired'
const tone = { Working: 'good', UnderMaintenance: 'warn', Retired: 'off' } as const
const statusBadge = (status: Status) => <Badge key="status" tone={tone[status]}>{words(status)}</Badge>

const equipmentTabs = <Tabs links={[['/admin/equipment', 'Equipment'], ['/admin/equipment/history', 'Service history']]} />

export function Equipment() {
  const { options, blocked } = useOptions('branches')
  const overdue = (e: Item) => e.status !== 'Retired' && !!options && !!e.nextServiceOn && e.nextServiceOn < options.today
  return (
    <>
      {equipmentTabs}
      <Manage<Item>
        title="Equipment"
        noun="equipment"
        path="admin/equipment"
        intro="Machines and gear in each branch, whether they work, and when they need a service."
        canChange={useCanChange('Equipment')}
        blocked={blocked}
        columns={['Name', 'Branch', 'Serial number', 'Entry date', 'Cost', 'Last service', 'Next service', 'Status', 'History']}
        cells={(e) => [
          e.name, e.branchName, e.serialNumber, e.purchasedOn && day(e.purchasedOn), e.purchaseCost !== null && money(e.purchaseCost),
          e.lastServiceOn && day(e.lastServiceOn),
          e.nextServiceOn && (overdue(e) ? <Badge key="next" tone="warn">Overdue: {day(e.nextServiceOn)}</Badge> : day(e.nextServiceOn)),
          statusBadge(e.status),
          <Link key="history" to={`/admin/equipment/history?equipment=${e.id}`} aria-label={`History of ${e.name}`}>View</Link>,
        ]}
        fields={(e) => (
          <>
            <Field label="Name" name="name" defaultValue={e?.name} required autoFocus />
            <Choice label="Branch" name="branchId" options={options?.branches} value={e?.branchId} valueName={e?.branchName} />
            <Field label="Serial number (optional)" name="serialNumber" defaultValue={e?.serialNumber ?? ''} />
            <Choice label="Status" name="status" options={Object.keys(tone)} value={e?.status ?? 'Working'} />
            <Field label="Entry date (optional)" name="purchasedOn" type="date" defaultValue={e ? e.purchasedOn ?? '' : options?.today} />
            <Field label="Cost (optional)" name="purchaseCost" type="number" min={0} step="0.01" defaultValue={e?.purchaseCost ?? ''} />
          </>
        )}
      />
    </>
  )
}

interface HistoryEntry {
  id: number
  equipmentId: number
  equipmentName: string
  serialNumber: string | null
  kind: 'Added' | 'Service' | 'StatusChange'
  happenedOn: string
  status: Status
  details: string | null
  cost: number | null
  nextServiceOn: string | null
}

const withSerial = (name: string, serialNumber: string | null) => (serialNumber ? `${name} (${serialNumber})` : name)

export function EquipmentHistory() {
  const { options, blocked } = useOptions()
  const { items, error } = useList<Item>('admin/equipment')
  const [params] = useSearchParams()
  const [equipment, setEquipment] = useState(params.get('equipment') ?? '')
  const choices = items?.map((e) => ({ id: e.id, name: withSerial(e.name, e.serialNumber) }))
  return (
    <>
      {equipmentTabs}
      <Manage<HistoryEntry>
        title="Service history"
        noun="service"
        path="admin/equipment-history"
        query={equipment && `?equipmentId=${equipment}`}
        intro="Every entry, service and status change. The newest one sets the equipment's status. Service costs are not added to Expenses."
        canChange={useCanChange('Equipment')}
        blocked={blocked || error || (!items && 'Loading…') || (items?.length === 0 && <>First add <Link to="/admin/equipment?add">equipment</Link>.</>)}
        canEdit={(h) => h.kind === 'Service'}
        columns={['Equipment', 'Date', 'What happened', 'Details', 'Cost', 'Status after', 'Next service']}
        cells={(h) => [
          withSerial(h.equipmentName, h.serialNumber), day(h.happenedOn), words(h.kind), h.details, h.cost !== null && money(h.cost),
          statusBadge(h.status), h.nextServiceOn && day(h.nextServiceOn),
        ]}
        tools={
          <Select label="Equipment" options={[{ id: '', name: 'All equipment' }, ...(choices ?? [])]} value={equipment} onChange={setEquipment} />
        }
        fields={(h) => (
          <>
            {h
              ? <p><strong>{withSerial(h.equipmentName, h.serialNumber)}</strong></p>
              : <Choice label="Equipment" name="equipmentId" options={choices} value={equipment} />}
            <Field label="Service date" name="happenedOn" type="date" max={options?.today} defaultValue={h?.happenedOn ?? options?.today} required />
            <Field label="Next service (optional)" name="nextServiceOn" type="date" defaultValue={h?.nextServiceOn ?? ''} />
            <Choice label="Status after the service" name="status" options={Object.keys(tone)} value={h?.status ?? 'Working'} />
            <Field label="Cost (optional)" name="cost" type="number" min={0} step="0.01" defaultValue={h?.cost ?? ''} />
            <label className="wide">
              What was done
              <textarea name="details" rows={2} maxLength={1000} defaultValue={h?.details ?? ''} required />
            </label>
          </>
        )}
      />
    </>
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
