import '../../styles/Training.scss'
import { useState, type ReactNode } from 'react'
import Manage, { text } from '../Manage'
import { Choice, day, Field, Tabs, useCanChange, useOptions, type Options } from './fields'

const tabs = <Tabs links={[['../training', 'Workout plans'], ['../training/diets', 'Diet plans'], ['../training/progress', 'Progress']]} />
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

interface Plan {
  id: number
  memberId: number
  memberName: string
  trainerId: number | null
  trainerName: string | null
  name: string
  startsOn: string
  endsOn: string | null
  notes: string | null
}

interface Exercise {
  day: string
  name: string
  sets: number
  reps: number
  weightKg: number | null
}

interface Meal {
  name: string
  eatAt: string
  items: string
  calories: number | null
}

/** Rows that can be added and removed inside a form. */
function Lines<T>({ noun, initial, row }: { noun: string; initial: T[]; row: (line: T | null) => ReactNode }) {
  const [lines, setLines] = useState(() => (initial.length ? initial : [null]).map((line, key) => ({ key, line: line as T | null })))
  return (
    <fieldset className="wide lines">
      <legend>{noun}s</legend>
      {lines.map(({ key, line }, i) => (
        <div key={key} className="line">
          {row(line)}
          <button type="button" className="quiet" aria-label={`Remove ${noun.toLowerCase()} ${i + 1}`} onClick={() => setLines(lines.filter((l) => l.key !== key))}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="secondary" onClick={() => setLines([...lines, { key: (lines.at(-1)?.key ?? 0) + 1, line: null }])}>
        Add {noun.toLowerCase()}
      </button>
    </fieldset>
  )
}

/** Reads the rows of a Lines block back from the form, one column at a time. */
function readLines(values: FormData, prefix: string, columns: string[]) {
  const read = columns.map((column) => values.getAll(prefix + column).map((value) => String(value).trim() || null))
  return read[0].map((_, row) => Object.fromEntries(columns.map((column, i) => [column, read[i][row]])))
}

function PlanFields({ plan, options }: { plan: Plan | null; options: Options | null }) {
  return (
    <>
      <Field label="Plan name" name="name" defaultValue={plan?.name} required autoFocus />
      <Choice label="Member" name="memberId" options={options?.members} value={plan?.memberId} valueName={plan?.memberName} />
      <Choice label="Trainer" name="trainerId" options={options?.trainers} value={plan?.trainerId} valueName={plan?.trainerName} none="No trainer" />
      <Field label="Starts on" name="startsOn" type="date" defaultValue={plan?.startsOn ?? options?.today} required />
      <Field label="Ends on (optional)" name="endsOn" type="date" defaultValue={plan?.endsOn ?? ''} />
      <label className="wide">
        Notes (optional)
        <textarea name="notes" rows={2} maxLength={2000} defaultValue={plan?.notes ?? ''} />
      </label>
    </>
  )
}

const planBody = (values: FormData) =>
  Object.fromEntries(['name', 'memberId', 'trainerId', 'startsOn', 'endsOn', 'notes'].map((name) => [name, text(values, name)]))

export function Workouts() {
  const { options, blocked } = useOptions('members')
  return (
    <>
      {tabs}
      <Manage<Plan & { exercises: Exercise[] }>
        title="Workout plans"
        noun="workout plan"
        path="admin/workouts"
        intro="What each member should train, day by day."
        canChange={useCanChange('Training')}
        blocked={blocked}
        columns={['Plan', 'Member', 'Trainer', 'Starts', 'Ends', 'Exercises']}
        cells={(p) => [p.name, p.memberName, p.trainerName, day(p.startsOn), p.endsOn && day(p.endsOn), p.exercises.length]}
        fields={(p) => (
          <>
            <PlanFields plan={p} options={options} />
            <Lines<Exercise>
              noun="Exercise"
              initial={p?.exercises ?? []}
              row={(e) => (
                <>
                  <Choice label="Day" name="line.day" options={weekdays} value={e?.day ?? 'Monday'} />
                  <Field label="Exercise" name="line.name" defaultValue={e?.name} required />
                  <Field label="Sets" name="line.sets" type="number" min={1} max={100} defaultValue={e?.sets ?? 3} required />
                  <Field label="Reps" name="line.reps" type="number" min={1} max={1000} defaultValue={e?.reps ?? 10} required />
                  <Field label="Kg" name="line.weightKg" type="number" min={0} max={1000} step="0.5" defaultValue={e?.weightKg ?? ''} />
                </>
              )}
            />
          </>
        )}
        toBody={(values) => ({ ...planBody(values), exercises: readLines(values, 'line.', ['day', 'name', 'sets', 'reps', 'weightKg']) })}
      />
    </>
  )
}

export function Diets() {
  const { options, blocked } = useOptions('members')
  return (
    <>
      {tabs}
      <Manage<Plan & { meals: Meal[] }>
        title="Diet plans"
        noun="diet plan"
        path="admin/diets"
        intro="What each member should eat, and when."
        canChange={useCanChange('Training')}
        blocked={blocked}
        columns={['Plan', 'Member', 'Trainer', 'Starts', 'Ends', 'Meals']}
        cells={(p) => [p.name, p.memberName, p.trainerName, day(p.startsOn), p.endsOn && day(p.endsOn), p.meals.length]}
        fields={(p) => (
          <>
            <PlanFields plan={p} options={options} />
            <Lines<Meal>
              noun="Meal"
              initial={p?.meals ?? []}
              row={(m) => (
                <>
                  <Field label="Meal" name="line.name" defaultValue={m?.name} required />
                  <Field label="Time" name="line.eatAt" type="time" defaultValue={m?.eatAt.slice(0, 5) ?? '08:00'} required />
                  <Field label="Food" name="line.items" defaultValue={m?.items} maxLength={1000} required />
                  <Field label="Calories" name="line.calories" type="number" min={0} max={20000} defaultValue={m?.calories ?? ''} />
                </>
              )}
            />
          </>
        )}
        toBody={(values) => ({ ...planBody(values), meals: readLines(values, 'line.', ['name', 'eatAt', 'items', 'calories']) })}
      />
    </>
  )
}

interface Measurement {
  id: number
  memberId: number
  memberName: string
  recordedOn: string
  weightKg: number
  bodyFatPercent: number | null
  chestCm: number | null
  waistCm: number | null
  hipCm: number | null
  armCm: number | null
  notes: string | null
}

export function Progress() {
  const { options, blocked } = useOptions('members')
  return (
    <>
      {tabs}
      <Manage<Measurement>
        title="Progress"
        noun="measurement"
        path="admin/progress"
        intro="Weight and body measurements of each member over time."
        canChange={useCanChange('Training')}
        blocked={blocked}
        columns={['Member', 'Date', 'Weight (kg)', 'Body fat (%)', 'Chest (cm)', 'Waist (cm)', 'Hip (cm)', 'Arm (cm)', 'Notes']}
        cells={(p) => [p.memberName, day(p.recordedOn), p.weightKg, p.bodyFatPercent, p.chestCm, p.waistCm, p.hipCm, p.armCm, p.notes]}
        fields={(p) => (
          <>
            <Choice label="Member" name="memberId" options={options?.members} value={p?.memberId} valueName={p?.memberName} />
            <Field label="Date" name="recordedOn" type="date" max={options?.today} defaultValue={p?.recordedOn ?? options?.today} required />
            <Field label="Weight in kg" name="weightKg" type="number" min={20} max={500} step="0.1" defaultValue={p?.weightKg} required />
            <Field label="Body fat in % (optional)" name="bodyFatPercent" type="number" min={1} max={80} step="0.1" defaultValue={p?.bodyFatPercent ?? ''} />
            <Field label="Chest in cm (optional)" name="chestCm" type="number" min={20} max={300} step="0.1" defaultValue={p?.chestCm ?? ''} />
            <Field label="Waist in cm (optional)" name="waistCm" type="number" min={20} max={300} step="0.1" defaultValue={p?.waistCm ?? ''} />
            <Field label="Hip in cm (optional)" name="hipCm" type="number" min={20} max={300} step="0.1" defaultValue={p?.hipCm ?? ''} />
            <Field label="Arm in cm (optional)" name="armCm" type="number" min={5} max={100} step="0.1" defaultValue={p?.armCm ?? ''} />
            <Field label="Notes (optional)" name="notes" defaultValue={p?.notes ?? ''} wide />
          </>
        )}
      />
    </>
  )
}
