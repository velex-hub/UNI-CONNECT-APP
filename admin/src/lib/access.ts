import type { Access, CollectionBeforeChangeHook, Where } from 'payload'

/*
 * Who can do what in the dashboard.
 *
 * - Super admins (Velex) see and edit everything, including nationwide posts.
 * - Campus admins see and edit only their own university's content.
 */

type AdminUser = { id: number | string; role?: 'super' | 'campus' | null; university?: unknown }

const asAdmin = (user: unknown): AdminUser | null => (user ? (user as AdminUser) : null)

export const relId = (value: unknown): number | string | null => {
  if (value == null) return null
  if (typeof value === 'object' && 'id' in (value as object)) return (value as { id: number | string }).id
  return value as number | string
}

export const isSuper = (user: unknown) => asAdmin(user)?.role === 'super'

export const superOnly: Access = ({ req }) => isSuper(req.user)

export const signedIn: Access = ({ req }) => Boolean(req.user)

/** Campus admins are limited to rows whose `field` points at their university. */
export const campusScoped =
  (field = 'university'): Access =>
  ({ req }) => {
    const user = asAdmin(req.user)
    if (!user) return false
    if (user.role === 'super') return true
    const uni = relId(user.university)
    if (!uni) return false
    return { [field]: { equals: uni } } as Where
  }

/** Campus admins can only create content for their own university. */
export const pinToOwnUniversity: CollectionBeforeChangeHook = ({ data, req }) => {
  const user = asAdmin(req.user)
  if (user && user.role !== 'super') {
    data.university = relId(user.university)
  }
  return data
}
