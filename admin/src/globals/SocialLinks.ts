import type { GlobalConfig } from 'payload'

import { superOnly } from '../lib/access'

/** Campus Connect's own social accounts, listed in the app's Media → Social Connect. */
export const SocialLinks: GlobalConfig = {
  slug: 'social-links',
  label: 'Social links',
  admin: { group: 'Settings' },
  access: { read: () => true, update: superOnly },
  fields: [
    {
      name: 'links',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: ['youtube', 'tiktok', 'instagram', 'facebook', 'x', 'linkedin', 'whatsapp'].map((v) => ({
            value: v,
            label: v === 'x' ? 'X (Twitter)' : v[0].toUpperCase() + v.slice(1),
          })),
        },
        { name: 'handle', type: 'text', required: true, admin: { description: 'For example @campusconnectke' } },
        { name: 'url', type: 'text', required: true },
      ],
    },
  ],
}
