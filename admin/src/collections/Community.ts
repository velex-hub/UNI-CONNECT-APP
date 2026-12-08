import type { CollectionConfig } from 'payload'

import { campusScoped, isSuper, superOnly } from '../lib/access'

/** App users (students). Created automatically the first time they open the app. */
export const Profiles: CollectionConfig = {
  slug: 'profiles',
  labels: { singular: 'Student', plural: 'Students' },
  admin: {
    group: 'People',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'university', 'banned', 'createdAt'],
    listSearchableFields: ['name', 'email'],
  },
  access: {
    read: campusScoped(),
    create: () => false,
    update: campusScoped(),
    delete: superOnly,
  },
  fields: [
    { name: 'name', type: 'text' },
    { name: 'email', type: 'email', admin: { readOnly: true } },
    { name: 'clerkId', type: 'text', required: true, unique: true, index: true, admin: { readOnly: true } },
    { name: 'university', type: 'relationship', relationTo: 'universities' },
    {
      name: 'banned',
      label: 'Blocked from posting',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
}

/** Students reporting a Marketplace listing (scam, wrong info, offensive). */
export const Reports: CollectionConfig = {
  slug: 'reports',
  admin: {
    group: 'People',
    defaultColumns: ['listing', 'reason', 'resolved', 'createdAt'],
  },
  access: {
    read: campusScoped(),
    create: () => false,
    update: campusScoped(),
    delete: ({ req }) => isSuper(req.user),
  },
  fields: [
    { name: 'listing', type: 'relationship', relationTo: 'listings', required: true },
    {
      name: 'reason',
      type: 'select',
      required: true,
      options: [
        { value: 'scam', label: 'Scam or fraud' },
        { value: 'prohibited', label: 'Prohibited item' },
        { value: 'offensive', label: 'Offensive content' },
        { value: 'wrong', label: 'Wrong or misleading info' },
        { value: 'other', label: 'Other' },
      ],
    },
    { name: 'details', type: 'textarea' },
    { name: 'reporter', type: 'relationship', relationTo: 'profiles', admin: { readOnly: true } },
    { name: 'university', type: 'relationship', relationTo: 'universities', admin: { readOnly: true } },
    { name: 'resolved', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}

/** Device push tokens, used to tell students when their post is approved. */
export const PushTokens: CollectionConfig = {
  slug: 'push-tokens',
  admin: { group: 'Settings', hidden: ({ user }) => !isSuper(user) },
  access: { read: superOnly, create: () => false, update: superOnly, delete: superOnly },
  fields: [
    { name: 'token', type: 'text', required: true, unique: true, index: true },
    { name: 'profile', type: 'relationship', relationTo: 'profiles', required: true },
  ],
}
