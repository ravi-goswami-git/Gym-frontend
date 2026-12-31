import { Navigate, Route, Routes } from 'react-router'
import { basePath, homePath, useAuth } from './auth'
import Layout from './Layout'
import Account from './pages/Account'
import Audit from './pages/Audit'
import { Memberships, MembershipPlans, Payments, Refunds } from './pages/admin/Billing'
import { Bookings, Classes, Sessions } from './pages/admin/Classes'
import Dashboard from './pages/admin/Dashboard'
import { Products, Stock } from './pages/admin/Inventory'
import Leads from './pages/admin/Leads'
import MemberProfile from './pages/admin/MemberProfile'
import News from './pages/admin/News'
import { Equipment, EquipmentHistory, Expenses } from './pages/admin/Operations'
import { Attendance, Branches, Members, RefusedEntries, Trainers } from './pages/admin/People'
import { BranchReport, MethodReport, Reports, TrainerReport } from './pages/admin/Reports'
import Settings from './pages/admin/Settings'
import { Employees, Holidays, Leaves, Payslips, TrainerAttendance } from './pages/admin/Staff'
import { Diets, Progress, Workouts } from './pages/admin/Training'
import Home from './pages/Home'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import GymPayments from './pages/superAdmin/GymPayments'
import Gyms from './pages/superAdmin/Gyms'
import Overview from './pages/superAdmin/Overview'
import Plans from './pages/superAdmin/Plans'
import TenantAdmins from './pages/superAdmin/TenantAdmins'
import Admins from './pages/tenantAdmin/Admins'
import Roles from './pages/tenantAdmin/Roles'
import { MyAttendance, MyHolidays, MyLeaves, TrainerHome } from './pages/trainer/Trainer'

/** Decides which screens show. The backend is what protects the data. */
export default function App() {
  const { user } = useAuth()

  if (!user)
    return (
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/super-admin/*" element={<Login gym="" />} />
        <Route path="/:slug/*" element={<Login />} />
      </Routes>
    )

  const isTenantAdmin = user.role === 'TenantAdmin'
  const toHome = <Navigate to={homePath(user)} replace />
  return (
    <Routes>
      <Route path={basePath(user)} element={<Layout />}>
        <Route index element={toHome} />
        <Route path="account" element={<Account />} />
        {!user.mustChangePassword && <>
          {user.role === 'SuperAdmin' && <>
            <Route path="dashboard" element={<Overview />} />
            <Route path="tenant-admins" element={<TenantAdmins />} />
            <Route path="gyms" element={<Gyms />} />
            <Route path="plans" element={<Plans />} />
            <Route path="payments" element={<GymPayments />} />
            <Route path="audit" element={<Audit path="super-admin/audit" showGym />} />
          </>}
          {(isTenantAdmin || user.role === 'Admin') && <>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="members" element={<Members />} />
            <Route path="members/:id" element={<MemberProfile />} />
            <Route path="leads" element={<Leads />} />
            <Route path="memberships" element={<Memberships />} />
            <Route path="payments" element={<Payments />} />
            <Route path="payments/refunds" element={<Refunds />} />
            <Route path="check-ins" element={<Attendance />} />
            <Route path="check-ins/refused" element={<RefusedEntries />} />
            <Route path="classes" element={<Classes />} />
            <Route path="classes/sessions" element={<Sessions />} />
            <Route path="classes/bookings" element={<Bookings />} />
            <Route path="trainers" element={<Trainers />} />
            <Route path="staff" element={<Employees />} />
            <Route path="staff/leave" element={<Leaves />} />
            <Route path="staff/salaries" element={<Payslips />} />
            <Route path="staff/trainers" element={<TrainerAttendance />} />
            <Route path="staff/holidays" element={<Holidays />} />
            <Route path="training" element={<Workouts />} />
            <Route path="training/diets" element={<Diets />} />
            <Route path="training/progress" element={<Progress />} />
            <Route path="plans" element={<MembershipPlans />} />
            <Route path="branches" element={<Branches />} />
            <Route path="equipment" element={<Equipment />} />
            <Route path="equipment/history" element={<EquipmentHistory />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="inventory" element={<Products />} />
            <Route path="inventory/stock" element={<Stock />} />
            <Route path="reports" element={<Reports />} />
            <Route path="reports/branches" element={<BranchReport />} />
            <Route path="reports/trainers" element={<TrainerReport />} />
            <Route path="reports/methods" element={<MethodReport />} />
            <Route path="settings" element={<Settings />} />
            <Route path="audit" element={<Audit path="admin/audit" />} />
            <Route path="news" element={<News />} />
          </>}
          {isTenantAdmin && <>
            <Route path="admins" element={<Admins />} />
            <Route path="roles" element={<Roles />} />
          </>}
          {user.role === 'Trainer' && <>
            <Route path="dashboard" element={<TrainerHome />} />
            <Route path="attendance" element={<MyAttendance />} />
            <Route path="leave" element={<MyLeaves />} />
            <Route path="holidays" element={<MyHolidays />} />
          </>}
          {user.role === 'User' && <Route path="dashboard" element={<Home />} />}
        </>}
      </Route>
      {/* Also another gym's address, or a screen of another role. */}
      <Route path="*" element={toHome} />
    </Routes>
  )
}
