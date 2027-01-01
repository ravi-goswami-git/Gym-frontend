import './styles/Layout.scss'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import type { Area } from './api'
import { basePath, homePath, roleName, useAuth } from './auth'
import Bell from './Bell'
import Clock from './Clock'
import Icon, { type IconName } from './Icon'
import ThemeButton from './ThemeButton'

/** `to` is relative to the gym's address, such as /iron-house. */
type Item = [to: string, label: string, icon: IconName, area?: Area]

const superAdminMenu: Item[] = [
  ['dashboard', 'Overview', 'dashboard'],
  ['gyms', 'Gyms', 'trainers'],
  ['tenant-admins', 'Tenant admins', 'members'],
  ['plans', 'Platform plans', 'card'],
  ['payments', 'Gym payments', 'billing'],
  ['audit', 'Audit log', 'audit'],
]
const adminMenu: Item[] = [
  ['dashboard', 'Dashboard', 'dashboard'],
  ['members', 'Members', 'members', 'Members'],
  ['leads', 'Leads', 'leads', 'Leads'],
  ['news', 'News and posters', 'news', 'News'],
  ['memberships', 'Memberships', 'card', 'Payments'],
  ['payments', 'Payments', 'billing', 'Payments'],
  ['check-ins', 'Check-ins', 'checkin', 'Attendance'],
  ['classes', 'Classes', 'classes', 'Classes'],
  ['trainers', 'Trainers', 'trainers', 'Trainers'],
  ['staff', 'Staff and salaries', 'staff', 'Staff'],
  ['training', 'Workouts and diets', 'training', 'Training'],
  ['plans', 'Membership plans', 'plans', 'MembershipPlans'],
  ['branches', 'Branches', 'branches', 'Branches'],
  ['equipment', 'Equipment', 'equipment', 'Equipment'],
  ['inventory', 'Inventory', 'inventory', 'Inventory'],
  ['expenses', 'Expenses', 'expenses', 'Expenses'],
  ['reports', 'Reports', 'reports', 'Reports'],
  ['settings', 'Gym settings', 'settings', 'Settings'],
  ['audit', 'Audit log', 'audit', 'AuditLog'],
]
/** A tenant admin sees the whole admin menu and these. */
const tenantAdminMenu: Item[] = [
  ['admins', 'Admins', 'members'],
  ['roles', 'Roles and access', 'roles'],
]
const trainerMenu: Item[] = [
  ['dashboard', 'Home', 'dashboard'],
  ['attendance', 'My attendance', 'checkin'],
  ['leave', 'My leave', 'classes'],
  ['holidays', 'Holidays', 'news'],
]

export default function Layout() {
  const { user: signedIn, setSession } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const user = signedIn!
  const [open, setOpen] = useState(localStorage.getItem('sidebar') !== 'closed')

  const menu: Item[] = user.mustChangePassword
    ? []
    : {
        SuperAdmin: superAdminMenu,
        TenantAdmin: [...adminMenu, ...tenantAdminMenu],
        Admin: adminMenu.filter(([, , , area]) => !area || user.access?.[area]),
        Trainer: trainerMenu,
        User: [['dashboard', 'Home', 'dashboard']] satisfies Item[],
      }[user.role]

  function toggleSidebar() {
    localStorage.setItem('sidebar', open ? 'closed' : 'open')
    setOpen(!open)
  }

  function goBack() {
    // The router counts the pages opened in this tab. Without an earlier one, back would leave the app.
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate(homePath(user), { replace: true })
  }

  function signOut() {
    setSession(null)
    navigate(basePath(user), { replace: true })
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
            <NavLink key={to} to={to} title={open ? undefined : label}>
              <Icon name={icon} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="page">
        <header className="topbar">
          <div className="topbar-start">
            {pathname !== homePath(user) && !user.mustChangePassword && (
              <button type="button" className="back" onClick={goBack}><Icon name="back" />Back</button>
            )}
            <Clock userId={user.id} />
          </div>
          {!['SuperAdmin', 'Trainer'].includes(user.role) && !user.mustChangePassword && <Bell isAdmin={user.role !== 'User'} />}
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
            <Link to="account"><Icon name="account" />Account and password</Link>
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
