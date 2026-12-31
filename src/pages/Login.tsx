import '../styles/Login.scss'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api'
import { useAuth } from '../auth'
import ThemeButton from '../ThemeButton'

/** `gym` is empty for the Super Admin. Without it, the address names the gym: /iron-house. */
export default function Login({ gym }: { gym?: string }) {
  const { setSession } = useAuth()
  const params = useParams()
  const slug = gym ?? params.slug
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const session = await api.login(slug ?? String(form.get('gym')), String(form.get('email')), String(form.get('password')))
      if (session.user.gymSlug) localStorage.setItem('gym-code', session.user.gymSlug)
      setSession(session)
    } catch (e) {
      setError((e as Error).message)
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
        <h1>Be-Fit Gym</h1>
        <p>Sign in with the account your gym or platform administrator gave you.</p>
        {slug === undefined ? (
          <label>
            Gym code (empty for a Super Admin)
            <input
              name="gym" defaultValue={localStorage.getItem('gym-code') ?? ''} autoCapitalize="none" autoComplete="organization"
              maxLength={40} placeholder="iron-house"
            />
          </label>
        ) : <p>{slug ? <>Gym: <strong>{slug}</strong></> : 'Super Admin'}. <Link to="/">Use another gym</Link></p>}
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required maxLength={200} autoFocus />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required maxLength={128} />
        </label>
        <p className="error" role="alert">{error}</p>
        <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p>Do you own a gym? <Link to="/sign-up">Register it</Link></p>
      </form>
    </main>
  )
}
