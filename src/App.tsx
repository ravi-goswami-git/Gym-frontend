import { Navigate, Outlet, Route, Routes } from 'react-router'
import type { Role } from './api'
import { homePath, useAuth } from './auth'
import Layout from './Layout'
import Account from './pages/Account'
import { Memberships, MembershipPlans, Payments } from './pages/admin/Billing'
import { Bookings, Classes, Sessions } from './pages/admin/Classes'
import Dashboard from './pages/admin/Dashboard'
import News from './pages/admin/News'
import { Equipment, EquipmentHistory, Expenses, Reports } from './pages/admin/Operations'
import { Attendance, Branches, Members, Trainers } from './pages/admin/People'
import { Diets, Workouts } from './pages/admin/Training'
import Home from './pages/Home'
import Login from './pages/Login'
import Admins from './pages/superAdmin/Admins'
import Gyms from './pages/superAdmin/Gyms'
import Plans from './pages/superAdmin/Plans'
import Roles from './pages/superAdmin/Roles'

/** Decides which screens show. The backend is what protects the data. */
function Only({ role }: { role: Role }) {
  const { user } = useAuth()
  return user?.role === role ? <Outlet /> : <Navigate to="/" replace />
}

export default function App() {
  const { user } = useAuth()

  if (!user) return <Login />
  if (user.mustChangePassword)
    return (
      <Routes>
        <Route element={<Layout />}>
          <Route path="*" element={<Account />} />
        </Route>
      </Routes>
    )

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route element={<Only role="SuperAdmin" />}>
          <Route path="/super-admin" element={<Admins />} />
          <Route path="/super-admin/roles" element={<Roles />} />
          <Route path="/super-admin/gyms" element={<Gyms />} />
          <Route path="/super-admin/plans" element={<Plans />} />
        </Route>
        <Route element={<Only role="Admin" />}>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/members" element={<Members />} />
          <Route path="/admin/memberships" element={<Memberships />} />
          <Route path="/admin/payments" element={<Payments />} />
          <Route path="/admin/check-ins" element={<Attendance />} />
          <Route path="/admin/classes" element={<Classes />} />
          <Route path="/admin/classes/sessions" element={<Sessions />} />
          <Route path="/admin/classes/bookings" element={<Bookings />} />
          <Route path="/admin/trainers" element={<Trainers />} />
          <Route path="/admin/training" element={<Workouts />} />
          <Route path="/admin/training/diets" element={<Diets />} />
          <Route path="/admin/plans" element={<MembershipPlans />} />
          <Route path="/admin/branches" element={<Branches />} />
          <Route path="/admin/equipment" element={<Equipment />} />
          <Route path="/admin/equipment/history" element={<EquipmentHistory />} />
          <Route path="/admin/expenses" element={<Expenses />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/news" element={<News />} />
        </Route>
        <Route element={<Only role="User" />}>
          <Route path="/member" element={<Home />} />
        </Route>
        <Route path="/account" element={<Account />} />
        <Route path="*" element={<Navigate to={homePath[user.role]} replace />} />
      </Route>
    </Routes>
  )
}
