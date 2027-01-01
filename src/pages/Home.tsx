import '../styles/Home.scss'
import { useEffect, useState } from 'react'
import { api, endsIn, type Expiry } from '../api'
import { useAuth } from '../auth'
import NewsFeed from './NewsFeed'
import { day } from './admin/fields'

export default function Home() {
  const user = useAuth().user!
  const [memberships, setMemberships] = useState<Expiry[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api.get<Expiry[]>('member/membership').then(setMemberships, (e: Error) => setError(e.message))
  }, [])
  const mine = memberships?.[0]

  return (
    <>
      <h1>Welcome, {user.fullName}</h1>
      <p>You are signed in as a member{user.gymName && ` of ${user.gymName}`}.</p>
      <p className="error" role="alert">{error}</p>
      {mine && mine.daysLeft <= 7 && (
        <p className="notice warn" role="status">
          <strong>{mine.daysLeft < 0 ? 'Your membership has ended.' : `Your membership ${endsIn(mine.daysLeft).toLowerCase()}.`}</strong>{' '}
          Renew it at your gym's front desk to keep training.
        </p>
      )}
      {mine && (
        <dl>
          <dt>Plan</dt>
          <dd>{mine.planName}</dd>
          {mine.status === 'Frozen' && (
            <>
              <dt>Status</dt>
              <dd>Frozen</dd>
            </>
          )}
          <dt>Expires on</dt>
          <dd>{day(mine.endsOn)}</dd>
        </dl>
      )}
      {memberships?.length === 0 && <p className="notice">You have no membership yet. Ask at your gym's front desk.</p>}
      <NewsFeed />
    </>
  )
}
