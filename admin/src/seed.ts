import { getPayload } from 'payload'

import config from './payload.config'

/**
 * Adds the starting list of Kenyan universities (skips ones that already exist).
 * Run with: npm run seed
 */
const UNIVERSITIES = [
  { name: 'University of Nairobi', shortName: 'UoN', city: 'Nairobi' },
  { name: 'Kenyatta University', shortName: 'KU', city: 'Nairobi' },
  { name: 'Jomo Kenyatta University of Agriculture and Technology', shortName: 'JKUAT', city: 'Juja' },
  { name: 'Strathmore University', shortName: 'Strathmore', city: 'Nairobi' },
  { name: 'Moi University', shortName: 'MU', city: 'Eldoret' },
  { name: 'Egerton University', shortName: 'Egerton', city: 'Njoro' },
  { name: 'Maseno University', shortName: 'Maseno', city: 'Maseno' },
  { name: 'Technical University of Kenya', shortName: 'TUK', city: 'Nairobi' },
  { name: 'Mount Kenya University', shortName: 'MKU', city: 'Thika' },
  { name: 'United States International University – Africa', shortName: 'USIU-A', city: 'Nairobi' },
  { name: 'Dedan Kimathi University of Technology', shortName: 'DeKUT', city: 'Nyeri' },
  { name: 'Multimedia University of Kenya', shortName: 'MMU', city: 'Nairobi' },
]

const payload = await getPayload({ config })

for (const uni of UNIVERSITIES) {
  const { totalDocs } = await payload.count({
    collection: 'universities',
    where: { shortName: { equals: uni.shortName } },
  })
  if (totalDocs === 0) {
    await payload.create({ collection: 'universities', data: uni })
    payload.logger.info(`Added ${uni.name}`)
  }
}
payload.logger.info('Seed complete.')
process.exit(0)
