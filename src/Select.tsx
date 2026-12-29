import './styles/Select.scss'
import { useId, useRef, useState, type KeyboardEvent } from 'react'

interface Props {
  label: string
  options: readonly { id: number | string; name: string }[]
  /** The current choice, or only the first one when there is no onChange. */
  value?: number | string | null
  onChange?: (id: string) => void
  /** Sends the choice with the form under this name. */
  name?: string
  required?: boolean
}

/** A dropdown with a search box. Every dropdown in the app uses it. */
export default function Select({ label, options, value, onChange, name, required }: Props) {
  const id = useId()
  const [own, setOwn] = useState(String(value ?? ''))
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(0)
  const [missing, setMissing] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const card = useRef<HTMLDivElement>(null)

  const current = onChange ? String(value ?? '') : own
  const matches = (text: string) => options.filter((o) => o.name.toLowerCase().includes(text.trim().toLowerCase()))
  const found = open ? matches(search) : []

  function pick(option: { id: number | string } | undefined) {
    if (!option) return
    setOwn(String(option.id))
    setMissing(false)
    onChange?.(String(option.id))
    card.current?.hidePopover()
    // The browser does not return focus from a card that opened inside another one, such as the clock's.
    button.current?.focus()
  }

  function move(to: number) {
    setActive(to)
    document.getElementById(`${id}-${to}`)?.scrollIntoView({ block: 'nearest' })
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown') move(Math.min(found.length - 1, active + 1))
    else if (e.key === 'ArrowUp') move(Math.max(0, active - 1))
    // Without this, Enter would send the form.
    else if (e.key === 'Enter') pick(found[active])
    else {
      if (e.key === 'Escape') button.current?.focus()
      return
    }
    e.preventDefault()
  }

  return (
    <div className="select">
      <button
        ref={button} type="button" popoverTarget={`${id}-card`} aria-haspopup="listbox"
        aria-label={`${label}: ${options.find((o) => String(o.id) === current)?.name ?? 'Choose'}`}
        aria-describedby={missing ? `${id}-missing` : undefined}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown') return
          e.preventDefault()
          e.currentTarget.click()
        }}
      >
        {options.find((o) => String(o.id) === current)?.name ?? 'Choose'}
      </button>
      {name && (
        <input
          className="select-value" name={name} value={current} required={required} onChange={() => { }} tabIndex={-1} aria-hidden="true"
          onInvalid={(e) => {
            // The browser would point at this hidden input, so the message goes under the button.
            e.preventDefault()
            setMissing(true)
            if (e.currentTarget.form?.querySelector('input:invalid, textarea:invalid') === e.currentTarget) button.current?.focus()
          }}
        />
      )}
      {missing && <small id={`${id}-missing`} className="error">Choose one from the list.</small>}
      <div
        ref={card} id={`${id}-card`} className="select-card" popover="auto"
        onBeforeToggle={(e) => {
          setOpen(e.newState === 'open')
          setSearch('')
          setActive(Math.max(0, options.findIndex((o) => String(o.id) === current)))
        }}
        onToggle={(e) => {
          if (e.newState !== 'open') return
          move(active)
          // On a touch screen this would open the keyboard over the list.
          if (matchMedia('(pointer: fine)').matches) e.currentTarget.querySelector('input')?.focus()
        }}
      >
        <input
          type="text" role="combobox" placeholder="Search" aria-label={`Search ${label.toLowerCase()}`} autoComplete="off"
          aria-expanded={open} aria-controls={`${id}-list`} aria-activedescendant={found[active] ? `${id}-${active}` : undefined}
          value={search} onKeyDown={onKeyDown}
          onChange={(e) => {
            setSearch(e.target.value)
            setActive(0)
          }}
        />
        <ul id={`${id}-list`} role="listbox" aria-label={label}>
          {found.map((o, i) => (
            <li
              key={o.id} id={`${id}-${i}`} role="option" aria-selected={String(o.id) === current}
              className={i === active ? 'active' : undefined} onClick={() => pick(o)}
            >
              {o.name}
            </li>
          ))}
        </ul>
        {open && found.length === 0 && <p role="status">Nothing matches.</p>}
      </div>
    </div>
  )
}
