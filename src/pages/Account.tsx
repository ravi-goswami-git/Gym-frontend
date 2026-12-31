import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api'
import { roleName, useAuth } from '../auth'

export default function Account() {
  const { user, setSession } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    setError('')
    setSaved(false)
    if (values.get('new') !== values.get('repeat')) {
      setError('The two new passwords do not match.')
      return
    }
    setBusy(true)
    try {
      setSession(await api.changePassword(String(values.get('current')), String(values.get('new'))))
      if (user!.mustChangePassword) navigate('../dashboard', { replace: true })
      form.reset()
      setSaved(true)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Account</h1>
      {user!.mustChangePassword && (
        <p className="notice">Your password is temporary. Choose your own password below to continue.</p>
      )}
      <dl>
        <dt>Name</dt>
        <dd>{user!.fullName}</dd>
        <dt>Email</dt>
        <dd>{user!.email}</dd>
        <dt>Role</dt>
        <dd>{roleName[user!.role]}</dd>
      </dl>
      <h2>Change password</h2>
      <p>This signs you out everywhere else.</p>
      <form onSubmit={submit}>
        <label>
          Current password
          <input name="current" type="password" autoComplete="current-password" required maxLength={128} />
        </label>
        <label>
          New password, at least 8 characters
          <input name="new" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
        </label>
        <label>
          Repeat new password
          <input name="repeat" type="password" autoComplete="new-password" required maxLength={128} />
        </label>
        <p className="error" role="alert">{error}</p>
        <p className="success" role="status">{saved && 'Password changed.'}</p>
        <button disabled={busy}>Change password</button>
      </form>
    </>
  )
}
