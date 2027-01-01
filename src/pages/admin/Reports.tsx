import { useState } from 'react'
import Manage from '../Manage'
import { methodName, money, Tabs } from './fields'

const tabs = (
  <Tabs
    links={[
      ['../reports', 'By month'], ['../reports/branches', 'By branch'],
      ['../reports/trainers', 'By trainer'], ['../reports/methods', 'By payment method'],
    ]}
  />
)

interface Month {
  id: number
  month: string
  income: number
  refunds: number
  expenses: number
  profit: number
  leads: number
  converted: number
  newMembers: number
  checkIns: number
}

export function Reports() {
  return (
    <>
      {tabs}
      <Manage<Month>
        title="Reports"
        noun="month"
        path="admin/reports"
        intro="The last 12 months. Income counts payments in the month you received them. Profit is income minus refunds and expenses."
        canChange={false}
        columns={['Month', 'Income', 'Refunds', 'Expenses', 'Profit', 'Leads', 'Converted', 'New members', 'Check-ins']}
        cells={(m) => [
          new Date(`${m.month}T00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
          money(m.income), money(m.refunds), money(m.expenses), money(m.profit), m.leads, m.converted, m.newMembers, m.checkIns,
        ]}
      />
    </>
  )
}

/** The month for a report. Empty means this month in the gym's own time. */
function useMonth() {
  const [month, setMonth] = useState('')
  return {
    query: month && `?month=${month}-01`,
    tools: (
      <label className="inline">
        Month (empty shows this month)
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      </label>
    ),
  }
}

interface BranchMonth {
  id: number
  name: string
  members: number
  newMembers: number
  checkIns: number
  income: number
  expenses: number
}

export function BranchReport() {
  return (
    <>
      {tabs}
      <Manage<BranchMonth>
        title="Report by branch"
        noun="branch"
        path="admin/reports/branches"
        {...useMonth()}
        intro="Income belongs to the member's branch, after refunds. Expenses of the whole gym are not included."
        canChange={false}
        columns={['Branch', 'Active members now', 'New members', 'Check-ins', 'Income', 'Expenses', 'Profit']}
        cells={(b) => [b.name, b.members, b.newMembers, b.checkIns, money(b.income), money(b.expenses), money(b.income - b.expenses)]}
      />
    </>
  )
}

interface TrainerMonth {
  id: number
  fullName: string
  members: number
  sessions: number
  cancelled: number
  attended: number
}

export function TrainerReport() {
  return (
    <>
      {tabs}
      <Manage<TrainerMonth>
        title="Report by trainer"
        noun="trainer"
        path="admin/reports/trainers"
        {...useMonth()}
        intro="Class sessions of each trainer in one month."
        canChange={false}
        columns={['Trainer', 'Active members now', 'Sessions', 'Cancelled sessions', 'Members who attended']}
        cells={(t) => [t.fullName, t.members, t.sessions, t.cancelled, t.attended]}
      />
    </>
  )
}

interface MethodMonth {
  id: number
  method: string
  count: number
  received: number
  refunded: number
}

export function MethodReport() {
  return (
    <>
      {tabs}
      <Manage<MethodMonth>
        title="Report by payment method"
        noun="method"
        path="admin/reports/methods"
        {...useMonth()}
        intro="Compare these totals with your cash box and bank statement."
        canChange={false}
        columns={['Method', 'Payments', 'Received', 'Refunded', 'Balance']}
        cells={(m) => [methodName(m.method), m.count, money(m.received), money(m.refunded), money(m.received - m.refunded)]}
      />
    </>
  )
}
