import 'react-datepicker/dist/react-datepicker.css'
import './styles/DateField.scss'
import { useId, useState } from 'react'
import DatePicker from 'react-datepicker'

const toIso = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')

interface Props {
  label: string
  /** The form sends the date under this name, as in "2026-12-29". */
  name: string
  defaultValue?: string | null
}

/** An optional date with a calendar. */
export default function DateField({ label, name, defaultValue }: Props) {
  const id = useId()
  const [date, setDate] = useState<Date | null>(defaultValue ? new Date(`${defaultValue}T00:00`) : null)
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <DatePicker
        id={id} selected={date} onChange={setDate} isClearable clearButtonTitle="Clear the date" placeholderText="Choose a date" autoComplete="off"
        dateFormat={['d MMM yyyy', 'dd/MM/yyyy', 'dd-MM-yyyy']} calendarStartDay={1} portalId="calendar" showPopperArrow={false}
      />
      <input type="hidden" name={name} value={date ? toIso(date) : ''} />
    </div>
  )
}

export const todayIso = () => toIso(new Date())
