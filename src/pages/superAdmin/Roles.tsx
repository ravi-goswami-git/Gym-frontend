import { Link } from 'react-router'
import { areaName, areas, type AdminRole } from '../../api'
import { Field } from '../admin/fields'
import Manage, { text } from '../Manage'

const levels = [['', 'No access'], ['View', 'View only'], ['Manage', 'View and change']]

export default function Roles() {
  return (
    <Manage<AdminRole>
      title="Roles and access"
      noun="role"
      path="super-admin/roles"
      intro={
        <>
          A role is a set of permissions, not a person. To add a person, go to <Link to="/super-admin">Admins</Link>.
          Roles are shared by all gyms: editing one changes every Admin who has it.
        </>
      }
      columns={['Role', 'Description', 'Can view and change', 'Can only view', 'Admins']}
      cells={(r) => {
        const named = (level: string) => areas.filter((a) => r.access[a] === level).map((a) => areaName[a])
        const manage = named('Manage')
        return [
          r.name,
          r.description,
          manage.length === areas.length ? 'Everything' : manage.join(', ') || 'None',
          named('View').join(', ') || 'None',
          r.adminCount,
        ]
      }}
      fields={(role) => (
        <>
          {role && role.adminCount > 0 && (
            <p><strong>Changes apply to {role.adminCount} {role.adminCount === 1 ? 'Admin' : 'Admins'}.</strong></p>
          )}
          <Field label="Role name" name="name" defaultValue={role?.name} required autoFocus />
          <Field label="Description (optional)" name="description" defaultValue={role?.description ?? ''} />
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  {levels.map(([, label]) => <th key={label} scope="col">{label}</th>)}
                </tr>
              </thead>
              <tbody>
                {areas.map((area) => (
                  <tr key={area}>
                    <th scope="row">{areaName[area]}</th>
                    {levels.map(([level, label]) => (
                      <td key={label}>
                        <input
                          type="radio"
                          name={area}
                          value={level}
                          defaultChecked={(role?.access[area] ?? '') === level}
                          aria-label={`${areaName[area]}: ${label}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      toBody={(values) => ({
        name: text(values, 'name'),
        description: text(values, 'description'),
        access: Object.fromEntries(areas.filter((a) => values.get(a)).map((a) => [a, values.get(a)])),
      })}
    />
  )
}
