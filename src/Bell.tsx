import './styles/Bell.scss'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { api, endsIn, type Expiry } from './api'
import Icon from './Icon'
import { day } from './pages/admin/fields'

/** Memberships that end within a week: every one in the gym for an Admin, their own for a member. */
export default function Bell({ isAdmin }: { isAdmin: boolean }) {
  const [items, setItems] = useState<Expiry[]>([])
  const { pathname } = useLocation()

  // Checked again on every page change, so a renewal clears its notice.
  useEffect(() => {
    let current = true
    api.get<Expiry[]>(isAdmin ? 'admin/expiring' : 'member/membership').then(
      (loaded) => current && setItems(loaded.filter((m) => m.daysLeft >= 0 && m.daysLeft <= 7)),
      () => { }, // The page itself reports connection problems.
    )
    return () => {
      current = false
    }
  }, [isAdmin, pathname])

  return (
    <>
      <button
        type="button" className="round bell" popoverTarget="notifications"
        aria-label={items.length ? `Notifications: ${items.length} ending soon` : 'Notifications: none'}
      >
        <Icon name="bell" />
        {items.length > 0 && <span className="count" aria-hidden="true">{items.length > 99 ? '99+' : items.length}</span>}
      </button>
      <div id="notifications" className="menu notifications" popover="auto">
        <p>
          <strong>Membership expiry</strong>
          <small>{items.length ? 'Ending within 7 days' : 'Nothing ends within 7 days.'}</small>
        </p>
        {items.length > 0 && (
          <ul>
            {items.map((m) => (
              <li key={m.id}>
                <span>
                  <strong>{isAdmin ? m.memberName : `Your ${m.planName} membership`}</strong>
                  <small>{isAdmin && [m.memberCode, m.planName, m.status === 'Frozen' && 'Frozen', m.phone].filter(Boolean).join(', ')}</small>
                </span>
                <span className="ends">
                  <span className="badge warn">{endsIn(m.daysLeft)}</span>
                  <small>{day(m.endsOn)}</small>
                </span>
              </li>
            ))}
          </ul>
        )}
        {isAdmin && items.length > 0 && (
          <Link to="/admin/members" onClick={(e) => e.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()}>View members</Link>
        )}
      </div>
    </>
  )
}
