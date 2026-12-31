export type Role = 'SuperAdmin' | 'TenantAdmin' | 'Admin' | 'Trainer' | 'User'

export type AccessLevel = 'View' | 'Manage'

/** Every area an Admin can be given access to, with the name shown on screen. */
export const areaName = {
  Branches: 'Branches',
  Members: 'Members',
  Trainers: 'Trainers',
  MembershipPlans: 'Membership plans',
  Payments: 'Payments and invoices',
  Attendance: 'Attendance',
  Classes: 'Classes',
  Training: 'Workouts and diets',
  Equipment: 'Equipment',
  Expenses: 'Expenses',
  Reports: 'Reports',
  News: 'News and posters',
  Leads: 'Leads',
  Staff: 'Staff and salaries',
  Inventory: 'Inventory',
  Settings: 'Gym settings',
  AuditLog: 'Audit log',
}
export type Area = keyof typeof areaName
export const areas = Object.keys(areaName) as Area[]
export type Access = Partial<Record<Area, AccessLevel>>

export interface User {
  id: number
  fullName: string
  email: string
  role: Role
  gymId: number | null
  gymName: string | null
  /** The gym code, used to sign in. */
  gymSlug: string | null
  mustChangePassword: boolean
  access: Access | null
}

export interface Plan {
  id: number
  name: string
  monthlyPrice: number
  quarterlyPrice: number | null
  annualPrice: number | null
  maxBranches: number
  maxMembers: number
  isActive: boolean
}

export interface Gym {
  id: number
  /** The gym code people sign in with. It also names the gym's own database. */
  slug: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  timeZone: string
  platformPlanId: number
  planName: string
  planExpiresOn: string | null
  isActive: boolean
  isTrial: boolean
  /** Signed up by itself and waits for approval. */
  isPending: boolean
  monthlyPrice: number
  branches: number
  maxBranches: number
  members: number
  maxMembers: number
}

export interface AdminRole {
  id: number
  name: string
  description: string | null
  access: Access
  adminCount: number
}

/** An Admin or a tenant admin. A tenant admin has no role, because they can do everything. */
export interface Admin {
  id: number
  fullName: string
  email: string
  phone: string | null
  adminRoleId: number | null
  roleName: string | null
  isActive: boolean
}

/** A membership and when it ends. */
export interface Expiry {
  id: number
  memberName: string
  memberCode: string
  phone: string | null
  planName: string
  endsOn: string
  daysLeft: number
  status: 'Active' | 'Frozen'
}

/** News or a poster from the gym. */
export interface Post {
  id: number
  title: string
  body: string | null
  hasImage: boolean
  /** The day the news is about. */
  forDate: string | null
  postedAt: string
  isActive: boolean
}

export const endsIn = (daysLeft: number) =>
  daysLeft === 0 ? 'Ends today' : daysLeft === 1 ? 'Ends tomorrow' : `Ends in ${daysLeft} days`

export interface Session {
  token: string
  expiresAt: string
  user: User
}

const baseUrl = import.meta.env.VITE_API_URL
if (!baseUrl) throw new Error('Set VITE_API_URL in frontend/.env. See .env.example.')

// Session storage: closing the tab signs out, which suits a shared front-desk computer.
const storageKey = 'gym-session'

export function loadSession(): Session | null {
  const stored = sessionStorage.getItem(storageKey)
  return stored ? (JSON.parse(stored) as Session) : null
}

export function storeSession(session: Session | null) {
  if (session) sessionStorage.setItem(storageKey, JSON.stringify(session))
  else sessionStorage.removeItem(storageKey)
}

let onSessionEnded = () => { }
export function setSessionEndedHandler(handler: () => void) {
  onSessionEnded = handler
}

async function request<T>(
  path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST',
  read: (response: Response) => Promise<unknown> = (response) => response.json(),
): Promise<T> {
  const token = loadSession()?.token
  let response: Response
  try {
    response = await fetch(baseUrl + path, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running, then try again.')
  }

  if (response.ok) return (await read(response)) as T
  // Ignore a late answer to a token that has since been replaced.
  if (response.status === 401 && token && token === loadSession()?.token) onSessionEnded()
  if (response.status === 429) throw new Error('Too many attempts. Wait one minute, then try again.')

  const problem = await response.json().catch(() => null)
  const fieldError = problem?.errors && Object.values<string[]>(problem.errors)[0]?.[0]
  throw new Error(fieldError ?? problem?.detail ?? `The server returned an error (${response.status}).`)
}

export const api = {
  login: (gym: string, email: string, password: string) => request<Session>('/api/auth/login', { gym, email, password }),
  me: () => request<User>('/api/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<Session>('/api/auth/change-password', { currentPassword, newPassword }),
  get: <T>(path: string) => request<T>(`/api/${path}`),
  image: (path: string) => request<Blob>(`/api/${path}`, undefined, 'GET', (response) => response.blob()),
  put: (path: string, body: unknown = {}) => request(`/api/${path}`, body, 'PUT'),
  save: (path: string, id: number | null, body: unknown) =>
    id === null ? request(`/api/${path}`, body) : request(`/api/${path}/${id}`, body, 'PUT'),
}
