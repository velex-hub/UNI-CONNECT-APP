import type { CollectionConfig } from 'payload'

import { signedIn } from '../lib/access'

/** Uploaded images: post photos, university logos, thumbnails. */
export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Files' },
  access: {
    // Images must be publicly readable so the mobile app can load them.
    read: () => true,
    create: signedIn,
    update: signedIn,
    delete: signedIn,
  },
  fields: [{ name: 'alt', label: 'Description (for accessibility)', type: 'text' }],
  upload: {
    mimeTypes: ['image/*'],
    focalPoint: true,
    // Smaller copy served to the app to keep downloads light.
    imageSizes: [{ name: 'card', width: 900, withoutEnlargement: true }],
  },
}
