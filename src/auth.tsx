import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, loadSession, setSessionEndedHandler, storeSession, type Role, type Session, type User } from './api'

/** The first part of every address: the gym's slug, or super-admin. The API never trusts it, only the signed-in user. */
export const basePath = (user: User) => `/${user.gymSlug ?? 'super-admin'}`

export const homePath = (user: User) => `${basePath(user)}/${user.mustChangePassword ? 'account' : 'dashboard'}`

export const roleName: Record<Role, string> = {
  SuperAdmin: 'Super Admin',
  TenantAdmin: 'Tenant Admin',
  Admin: 'Admin',
  Trainer: 'Trainer',
  User: 'Member',
}

interface Auth {
  user: User | null
  setSession: (session: Session | null) => void
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(() => loadSession()?.user ?? null)

  const setSession = useCallback((session: Session | null) => {
    storeSession(session)
    setUser(session?.user ?? null)
  }, [])

  useEffect(() => {
    setSessionEndedHandler(() => setSession(null))
    // Confirms a stored session after a reload. A rejected token signs out; being offline does not.
    if (loadSession()) api.me().then(setUser, () => { })
  }, [setSession])

  return <AuthContext value={{ user, setSession }}>{children}</AuthContext>
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth needs AuthProvider')
  return auth
}
