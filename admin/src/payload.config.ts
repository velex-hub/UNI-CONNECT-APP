import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Profiles, PushTokens, Reports } from './collections/Community'
import { Media } from './collections/Media'
import { PostCollections } from './collections/Posts'
import { Universities } from './collections/Universities'
import { Users } from './collections/Users'
import { mobileEndpoints } from './endpoints/mobile'
import { SocialLinks } from './globals/SocialLinks'
import { withRateLimit } from './lib/rate-limit'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Campus Connect Dashboard' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [...PostCollections, Universities, Profiles, Reports, PushTokens, Media, Users],
  globals: [SocialLinks],
  endpoints: withRateLimit(mobileEndpoints),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
  }),
  sharp,
  plugins: [
    // Uploaded images go to Vercel Blob when BLOB_READ_WRITE_TOKEN is set (the
    // deployed dashboard; Vercel's disk is temporary). Locally they stay in admin/media.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
})
