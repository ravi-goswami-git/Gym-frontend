import './styles/Layout.scss'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import type { Area } from './api'
import { roleName, useAuth } from './auth'
import Bell from './Bell'
import Clock from './Clock'
import Icon, { type IconName } from './Icon'
import ThemeButton from './ThemeButton'

type Item = [to: string, label: string, icon: IconName, area?: Area]

const superAdminMenu: Item[] = [
  ['/super-admin', 'Admins', 'members'],
  ['/super-admin/roles', 'Roles and access', 'roles'],
  ['/super-admin/gyms', 'Gyms', 'trainers'],
  ['/super-admin/plans', 'Platform plans', 'card'],
]
const adminMenu: Item[] = [
  ['/admin', 'Dashboard', 'dashboard'],
  ['/admin/members', 'Members', 'members', 'Members'],
  ['/admin/news', 'News and posters', 'news', 'News'],
  ['/admin/memberships', 'Memberships', 'card', 'Payments'],
  ['/admin/payments', 'Payments', 'billing', 'Payments'],
  ['/admin/check-ins', 'Check-ins', 'checkin', 'Attendance'],
  ['/admin/classes', 'Classes', 'classes', 'Classes'],
  ['/admin/trainers', 'Trainers', 'trainers', 'Trainers'],
  ['/admin/training', 'Workouts and diets', 'training', 'Training'],
  ['/admin/plans', 'Membership plans', 'plans', 'MembershipPlans'],
  ['/admin/branches', 'Branches', 'branches', 'Branches'],
  ['/admin/equipment', 'Equipment', 'equipment', 'Equipment'],
  ['/admin/expenses', 'Expenses', 'expenses', 'Expenses'],
  ['/admin/reports', 'Reports', 'reports', 'Reports'],
]

export default function Layout() {
  const { user: signedIn, setSession } = useAuth()
  const navigate = useNavigate()
  const user = signedIn!
  const [open, setOpen] = useState(localStorage.getItem('sidebar') !== 'closed')

  const menu: Item[] = user.mustChangePassword
    ? []
    : user.role === 'SuperAdmin'
      ? superAdminMenu
      : user.role === 'Admin'
        ? adminMenu.filter(([, , , area]) => !area || user.access?.[area])
        : [['/member', 'Home', 'dashboard']]

  function toggleSidebar() {
    localStorage.setItem('sidebar', open ? 'closed' : 'open')
    setOpen(!open)
  }

  function signOut() {
    setSession(null)
    navigate('/', { replace: true })
  }

  return (
    <div className={open ? 'shell' : 'shell closed'}>
      <aside className="sidebar">
        <div className="sidebar-top">
          <span className="brand">
            <img src="/favicon.svg" alt="" width="28" height="28" />
            {user.gymName ?? 'Be-Fit Gym'}
          </span>
          <button
            type="button" className="round sidebar-button" onClick={toggleSidebar}
            aria-label={open ? 'Close the side menu' : 'Open the side menu'} aria-expanded={open} aria-controls="main-menu"
          >
            <Icon name="menu" />
          </button>
        </div>
        <nav id="main-menu" aria-label="Main">
          {menu.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === '/admin' || to === '/super-admin'} title={open ? undefined : label}>
              <Icon name={icon} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="page">
        <header className="topbar">
          <Clock userId={user.id} />
          {user.role !== 'SuperAdmin' && !user.mustChangePassword && <Bell isAdmin={user.role === 'Admin'} />}
          <ThemeButton />
          <button type="button" className="profile" popoverTarget="profile-menu">
            <span className="avatar" aria-hidden="true">{initials(user.fullName)}</span>
            <span>
              {user.fullName}
              <small>{roleName[user.role]}</small>
            </span>
          </button>
          <div id="profile-menu" className="menu" popover="auto" onClick={(e) => e.currentTarget.hidePopover()}>
            <p>
              <strong>{user.fullName}</strong>
              <small>{user.email}</small>
            </p>
            <Link to="/account"><Icon name="account" />Account and password</Link>
            <button type="button" onClick={signOut}><Icon name="signout" />Sign out</button>
          </div>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')
