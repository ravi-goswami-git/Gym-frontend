import '../styles/Login.scss'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import ThemeButton from '../ThemeButton'
import { Choice, Field, money } from './admin/fields'
import { useList } from './Manage'

interface Offer {
  id: number
  name: string
  monthlyPrice: number
  maxBranches: number
  maxMembers: number
}

export default function SignUp() {
  const plans = useList<Offer>('sign-up/plans')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [slug, setSlug] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const saved = await api.save('sign-up', null, Object.fromEntries(new FormData(event.currentTarget))) as { slug: string }
      setSlug(saved.slug)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <ThemeButton />
      <div className="barbell" aria-hidden="true">
        <i className="plate red" />
        <i className="plate blue" />
        <i className="plate yellow" />
        <i className="plate green" />
        <i className="collar" />
      </div>
      <form onSubmit={submit}>
        <h1>Register your gym</h1>
        {slug ? (
          <p role="status">
            Thank you. Your gym code is <strong>{slug}</strong>. Write it down: everyone in your gym needs it to sign in.
            We will check your details. Once your gym is approved, you can sign in at <Link to={`/${slug}`}>{window.location.host}/{slug}</Link>.
          </p>
        ) : (
          <>
            <Field label="Gym name" name="gymName" required autoFocus />
            <Field label="Your full name" name="ownerName" autoComplete="name" required />
            <Field label="Email, used to sign in" name="email" type="email" autoComplete="username" required />
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" required />
            <Field label="Gym address (optional)" name="address" />
            <Choice
              label="Plan" name="platformPlanId"
              options={plans.items?.map((p) => ({
                id: p.id, name: `${p.name}: ${money(p.monthlyPrice)} a month, ${p.maxBranches} ${p.maxBranches === 1 ? 'branch' : 'branches'}, ${p.maxMembers} members`,
              }))}
            />
            <Field label="Password, at least 8 characters" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
            <p className="error" role="alert">{error || plans.error || (plans.items?.length === 0 && 'No plan is on offer yet.')}</p>
            <button disabled={busy}>{busy ? 'Sending…' : 'Register'}</button>
          </>
        )}
        <p><Link to="/">Back to sign in</Link></p>
      </form>
    </main>
  )
}
