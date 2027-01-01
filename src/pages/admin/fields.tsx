import '../../styles/fields.scss'
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { api, type Area } from '../../api'
import { useAuth } from '../../auth'
import Select from '../../Select'

export interface Option {
  id: number
  name: string
}

export const methods = [
  { id: 'Cash', name: 'Cash' }, { id: 'Card', name: 'Card' }, { id: 'Upi', name: 'UPI' },
  { id: 'BankTransfer', name: 'Bank transfer' }, { id: 'Online', name: 'Online' },
]
export const methodName = (id: string | null) => methods.find((m) => m.id === id)?.name

export interface Options {
  /** Today in the gym's own time. */
  today: string
  branches: Option[]
  trainers: Option[]
  members: (Option & { branchId: number })[]
  plans: (Option & { price: number; durationMonths: number })[]
  staff: Option[]
}

const missing = {
  branches: ['a branch', '../branches'],
  trainers: ['a trainer', '../trainers'],
  members: ['a member', '../members'],
  plans: ['a membership plan', '../plans'],
  staff: ['an employee', '../staff'],
} as const

/** The choices for a form, and why the form cannot open yet: still loading, or a needed list is empty. */
export function useOptions(...needs: (keyof typeof missing)[]) {
  const [options, setOptions] = useState<Options | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api.get<Options>('admin/options').then(setOptions, (e: Error) => setError(e.message))
  }, [])

  const empty = options && needs.find((need) => options[need].length === 0)
  const blocked: ReactNode =
    error || (!options && 'Loading…') || (empty && <>First add <Link to={`${missing[empty][1]}?add`}>{missing[empty][0]}</Link>.</>)
  return { options, blocked }
}

export const useCanChange = (area: Area) => useAuth().user?.access?.[area] === 'Manage'

export function Field({ label, wide, ...input }: { label: string; wide?: boolean } & ComponentProps<'input'>) {
  return (
    <label className={wide ? 'wide' : undefined}>
      {label}
      <input maxLength={200} {...input} />
    </label>
  )
}

interface ChoiceProps {
  label: string
  name: string
  options: readonly ({ id: number | string; name: string } | string)[] | undefined
  value?: number | string | null
  /** Name of the current value, which may no longer be on offer. */
  valueName?: string | null
  /** Text for leaving it empty. Without it a choice is required. */
  none?: string
}

export function Choice({ label, name, options = [], value, valueName, none }: ChoiceProps) {
  const all = options.map((o) => (typeof o === 'string' ? { id: o as number | string, name: words(o) } : o))
  if (value != null && valueName && !all.some((o) => o.id === value)) all.push({ id: value, name: valueName })
  return (
    <div className="field">
      {label}
      <Select
        label={label} name={name} value={value} required={none === undefined}
        options={none === undefined ? all : [{ id: '', name: none }, ...all]}
      />
    </div>
  )
}

export function Active({ value, label }: { value?: boolean; label: string }) {
  return (
    <label className="check wide">
      <input name="isActive" type="checkbox" defaultChecked={value ?? true} />
      {label}
    </label>
  )
}

export function Badge({ tone, children }: { tone: 'good' | 'warn' | 'off'; children: ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>
}

export const activeBadge = (isActive: boolean) =>
  isActive ? <Badge tone="good">Active</Badge> : <Badge tone="off">Inactive</Badge>

export function Tabs({ links }: { links: [to: string, label: string][] }) {
  return (
    <nav className="tabs" aria-label="Section">
      {links.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
    </nav>
  )
}

/** "UnderMaintenance" as "Under maintenance". */
export const words = (name: string) => name[0] + name.slice(1).replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 })
export const money = (amount: number) => rupees.format(amount)

// The API sends the gym's own time without a zone, so it is shown exactly as sent.
export const day = (date: string) =>
  new Date(`${date.slice(0, 10)}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export const time = (at: string) => new Date(at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
