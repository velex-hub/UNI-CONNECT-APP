import type { CollectionConfig } from 'payload'

import { isSuper, relId, superOnly } from '../lib/access'

/** Dashboard administrators. Students sign in to the app with Clerk instead. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Admin', plural: 'Admins' },
  admin: {
    group: 'Settings',
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'university'],
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 30 * 60 * 1000,
    tokenExpiration: 2 * 60 * 60,
  },
  access: {
    // Admins can see themselves; super admins manage everyone.
    read: ({ req }) => (isSuper(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    create: superOnly,
    update: ({ req }) => (isSuper(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    delete: superOnly,
  },
  hooks: {
    beforeChange: [
      async ({ data, req, operation }) => {
        // The very first account created becomes a super admin.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) data.role = 'super'
        }
        // Only super admins can change roles or universities.
        if (operation === 'update' && req.user && !isSuper(req.user)) {
          delete data.role
          delete data.university
        }
        if (data.role === 'super') data.university = null
        else if (data.role === 'campus' && !relId(data.university)) {
          throw new Error('A campus admin must be linked to a university.')
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'campus',
      options: [
        { label: 'Super admin (all universities)', value: 'super' },
        { label: 'Campus admin (one university)', value: 'campus' },
      ],
      access: { update: ({ req }) => isSuper(req.user) },
    },
    {
      name: 'university',
      type: 'relationship',
      relationTo: 'universities',
      admin: {
        condition: (data) => data?.role === 'campus',
        description: 'The university this admin manages.',
      },
      access: { update: ({ req }) => isSuper(req.user) },
    },
  ],
}
