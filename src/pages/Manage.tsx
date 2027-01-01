import '../styles/Manage.scss'
import { isValidElement, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../api'

/** Loads a list. Items stay null until the first answer arrives. */
export function useList<T>(path: string) {
  const [items, setItems] = useState<T[] | null>(null)
  const [error, setError] = useState('')
  const latest = useRef(0)
  const reload = useCallback(() => {
    // Only the newest request may answer, so a slow old one cannot replace it.
    const request = ++latest.current
    return api.get<T[]>(path).then(
      (loaded) => {
        if (request !== latest.current) return
        setItems(loaded)
        setError('')
      },
      (e: Error) => {
        if (request === latest.current) setError(e.message)
      },
    )
  }, [path])
  useEffect(() => void reload(), [reload])
  return { items, error, reload }
}

/** A form value as text, or null when it is empty. */
export const text = (values: FormData, name: string) => String(values.get(name) ?? '').trim() || null

/** What a cell says, without its markup. */
function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (Array.isArray(node)) return node.map(textOf).join('')
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : String(node)
}

/** Saves the rows as a file that Excel opens. */
function exportCsv(title: string, rows: string[][]) {
  // A leading =, +, - or @ would make Excel run the cell as a formula.
  const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`
  const csv = rows.map((row) => row.map(cell).join(',')).join('\r\n')
  const link = document.createElement('a')
  // The mark at the start tells Excel that the file is UTF-8.
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv' }))
  link.download = `${title}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

/** Every field by its name. The API reads numbers and dates from text. */
const allFields = (values: FormData) => ({
  ...Object.fromEntries([...new Set(values.keys())].map((name) => [name, text(values, name)])),
  isActive: values.has('isActive'),
})

interface Props<T> {
  title: string
  /** What one item is called, as in "Add gym". */
  noun: string
  /** Address of the list in the API, after /api/. */
  path: string
  /** Added to the address when loading, as in "?day=2026-12-28". */
  query?: string
  intro: ReactNode
  columns: string[]
  cells: (item: T) => ReactNode[]
  fields?: (item: T | null) => ReactNode
  toBody?: (values: FormData, item: T | null) => unknown
  /** Why nothing can be added yet. */
  blocked?: ReactNode
  /** False when the user may only look. */
  canChange?: boolean
  /** Text of the add button. Null hides it. */
  addLabel?: string | null
  /** Text of the button that opens a row's form. */
  editLabel?: string
  canEdit?: (item: T) => boolean
  /** Replaces the usual save. */
  save?: (body: unknown, item: T | null) => Promise<unknown>
  /** More buttons for a row. */
  actions?: (item: T, run: (work: () => Promise<unknown>) => void) => ReactNode
  /** Shown above the list. */
  tools?: ReactNode
}

export default function Manage<T extends { id: number }>(props: Props<T>) {
  const { canChange = true, addLabel = `Add ${props.noun}`, editLabel = 'Edit', canEdit = () => true } = props
  const { items, error: loadError, reload } = useList<T>(props.path + (props.query ?? ''))
  const [params] = useSearchParams()
  const [editing, setEditing] = useState<T | 'new' | null>(params.has('add') && canChange && addLabel ? 'new' : null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const item = editing === 'new' ? null : editing

  const rows = items?.map((row) => ({ row, cells: props.cells(row) })).filter(({ cells }) =>
    cells.some((cell) => textOf(cell).toLowerCase().includes(search.trim().toLowerCase())))
  const hasActions = canChange && !!(props.fields || props.actions)

  function open(target: T | 'new' | null) {
    setEditing(target)
    setError('')
    setSaved(false)
  }

  async function run(work: () => Promise<unknown>) {
    setBusy(true)
    setError('')
    setSaved(false)
    try {
      await work()
      open(null)
      setSaved(true)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = (props.toBody ?? allFields)(new FormData(event.currentTarget), item)
    void run(() => props.save?.(body, item) ?? api.save(props.path, item?.id ?? null, body))
  }

  return (
    <>
      <div className="toolbar">
        <h1>{props.title}</h1>
        {canChange && addLabel && !props.blocked && <button type="button" onClick={() => open('new')}>{addLabel}</button>}
      </div>
      <p>{props.intro}</p>
      {canChange && props.blocked && <div className="notice">{props.blocked}</div>}
      <p className="success" role="status">{saved && 'Saved.'}</p>
      <p className="error" role="alert">{loadError || (!editing && error)}</p>

      {editing && !props.blocked && props.fields && (
        <form key={item?.id ?? 'new'} className="editor" onSubmit={submit}>
          <h2>{item ? `${editLabel}${editLabel === 'Edit' ? ` ${props.noun}` : ''}` : addLabel}</h2>
          <div className="grid">{props.fields(item)}</div>
          <p className="error" role="alert">{error}</p>
          <div className="actions">
            <button disabled={busy}>Save</button>
            <button type="button" className="quiet" onClick={() => open(null)}>Cancel</button>
          </div>
        </form>
      )}

      {(props.tools || !!items?.length) && (
        <div className="filters">
          {props.tools}
          {items && items.length > 8 && (
            <input type="search" placeholder="Search this list" aria-label="Search this list" value={search} onChange={(e) => setSearch(e.target.value)} />
          )}
          {!!rows?.length && (
            <button type="button" className="secondary" onClick={() => exportCsv(props.title, [props.columns, ...rows.map(({ cells }) => cells.map(textOf))])}>
              Export
            </button>
          )}
        </div>
      )}
      {items?.length === 0 && <p>Nothing here yet.</p>}
      {!!items?.length && rows?.length === 0 && <p>Nothing matches your search.</p>}
      {!!rows?.length && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {props.columns.map((column) => <th key={column} scope="col">{column}</th>)}
                {hasActions && <th scope="col">Action</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ row, cells }) => (
                <tr key={row.id}>
                  {cells.map((cell, i) => <td key={props.columns[i]}>{cell}</td>)}
                  {hasActions && (
                    <td className="row-actions">
                      {props.fields && canEdit(row) && (
                        <button
                          type="button"
                          className="quiet"
                          aria-label={`${editLabel} ${textOf(cells[0])}`}
                          onClick={() => {
                            open(row)
                            window.scrollTo({ top: 0 })
                          }}
                        >
                          {editLabel}
                        </button>
                      )}
                      {props.actions?.(row, (work) => void run(work))}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
