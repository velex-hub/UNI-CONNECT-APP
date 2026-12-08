import type { CollectionConfig } from 'payload'

import { superOnly } from '../lib/access'

export const Universities: CollectionConfig = {
  slug: 'universities',
  admin: {
    group: 'Settings',
    useAsTitle: 'name',
    defaultColumns: ['name', 'shortName', 'city', 'active'],
  },
  access: {
    read: () => true,
    create: superOnly,
    update: superOnly,
    delete: superOnly,
  },
  defaultSort: 'name',
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'shortName',
      label: 'Short name',
      type: 'text',
      required: true,
      admin: { description: 'For example UoN, KU, JKUAT.' },
    },
    { name: 'city', type: 'text' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    {
      name: 'active',
      label: 'Show in app',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
  ],
}
