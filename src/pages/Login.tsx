import '../styles/Login.scss'
import { useState, type FormEvent } from 'react'
import { api } from '../api'
import { useAuth } from '../auth'
import ThemeButton from '../ThemeButton'

export default function Login() {
  const { setSession } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      setSession(await api.login(String(form.get('email')), String(form.get('password'))))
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
      </form>
    </main>
  )
}
