import Manage from './Manage'
import { words } from './admin/fields'

interface Entry {
  id: number
  at: string
  action: 'Added' | 'Modified' | 'Deleted' | 'SignIn'
  record: string
  recordId: number | null
  details: string | null
  userName: string | null
  gymName: string | null
}

const actionName = { Added: 'Added', Modified: 'Changed', Deleted: 'Removed', SignIn: 'Sign-in' }

export default function Audit({ path, showGym = false }: { path: string; showGym?: boolean }) {
  return (
    <Manage<Entry>
      title="Audit log"
      noun="entry"
      path={path}
      intro="The 500 newest changes and sign-ins. Each gym has its own log. Private values, such as medical notes, are never shown."
      canChange={false}
      columns={['When', 'Who', ...(showGym ? ['Gym'] : []), 'Action', 'Record', 'Details']}
      cells={(a) => [
        new Date(a.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }), a.userName ?? 'Platform',
        ...(showGym ? [a.gymName] : []), actionName[a.action],
        a.record === 'AppUser' ? `User ${a.recordId ?? ''}` : `${words(a.record)} ${a.recordId ?? ''}`, a.details,
      ]}
    />
  )
}
