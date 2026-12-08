import { addDataAndFileToRequest } from 'payload'
import type { Endpoint, PayloadRequest, Where } from 'payload'

import { POST_TYPES, type PostType } from '../collections/Posts'
import { relId } from '../lib/access'
import { getClerkIdentity, getClerkUser, isClerkConfigured } from '../lib/clerk'

/*
 * API used by the Campus Connect app (see the app's src/lib/api/client.ts).
 * Response shapes must match the app's src/lib/api/types.ts.
 *
 * Public reads only return approved posts. Writes need a Clerk session token.
 */

const json = (data: unknown, status = 200) => Response.json(data, { status })
const fail = (error: string, status = 400) => json({ error }, status)

const isPostType = (v: unknown): v is PostType => POST_TYPES.includes(v as PostType)

// ── Helpers ────────────────────────────────────────────────────────────────

function publicBaseUrl(req: PayloadRequest): string {
  if (process.env.PUBLIC_SERVER_URL) return process.env.PUBLIC_SERVER_URL.replace(/\/$/, '')
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  if (host) {
    const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'http'
    return `${proto}://${host}`
  }
  return (req.origin ?? '').replace(/\/$/, '')
}

type MediaDoc = { url?: string | null; sizes?: { card?: { url?: string | null } } }

function imageUrl(req: PayloadRequest, media: unknown): string | null {
  if (!media || typeof media !== 'object') return null
  const m = media as MediaDoc
  const path = m.sizes?.card?.url ?? m.url
  if (!path) return null
  return /^https?:\/\//.test(path) ? path : `${publicBaseUrl(req)}${path}`
}

type Doc = Record<string, unknown>

function toUniversity(req: PayloadRequest, u: unknown) {
  if (!u || typeof u !== 'object') return null
  const d = u as Doc
  return {
    id: String(d.id),
    name: d.name as string,
    shortName: d.shortName as string,
    city: (d.city as string) ?? null,
    logoUrl: imageUrl(req, d.logo),
  }
}

/** One flat shape for every section; fields that don't apply are left out. */
function toPost(req: PayloadRequest, type: PostType, d: Doc, includeStatus = false) {
  const pick = (...keys: string[]) =>
    Object.fromEntries(keys.filter((k) => d[k] != null && d[k] !== '').map((k) => [k, d[k]]))
  const author = d.author && typeof d.author === 'object' ? (d.author as Doc) : null
  return {
    id: String(d.id),
    type,
    title: d.title,
    imageUrl: imageUrl(req, d.image),
    university: toUniversity(req, d.university),
    authorName: (d.authorName as string) || (author?.name as string) || null,
    publishedAt: (d.publishedAt as string) ?? null,
    ...pick(
      'summary', 'body', 'category', 'featured',
      // events
      'startsAt', 'endsAt', 'venue', 'registerUrl',
      // opportunities / listings / media
      'kind', 'organisation', 'deadline', 'amount', 'winners', 'location', 'applyUrl',
      'price', 'priceFrom', 'contactPhone', 'whatsapp',
      'url', 'platform', 'duration', 'authorYear',
    ),
    organisationLogoUrl: imageUrl(req, d.organisationLogo),
    ...(includeStatus ? { status: d.status, rejectionReason: d.rejectionReason ?? null } : {}),
  }
}

type Profile = { id: number | string; name?: string; university?: unknown; banned?: boolean }

/** The signed-in student's profile, created on first use. */
async function requireProfile(req: PayloadRequest): Promise<{ profile: Profile } | { error: Response }> {
  if (!isClerkConfigured) return { error: fail('Sign-in is not configured on the server.', 503) }
  const identity = await getClerkIdentity(req.headers)
  if (!identity) return { error: fail('Not signed in.', 401) }

  const { docs } = await req.payload.find({
    collection: 'profiles',
    where: { clerkId: { equals: identity.userId } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  if (docs[0]) return { profile: docs[0] as unknown as Profile }

  const clerkUser = await getClerkUser(identity.userId)
  const created = await req.payload.create({
    collection: 'profiles',
    data: {
      clerkId: identity.userId,
      name: [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ') || undefined,
      email: clerkUser?.email,
    },
    overrideAccess: true,
  })
  return { profile: created as unknown as Profile }
}

const toMe = (req: PayloadRequest, p: Profile) => ({
  id: String(p.id),
  name: p.name ?? '',
  university: toUniversity(req, p.university),
})

async function readBody(req: PayloadRequest): Promise<Doc> {
  try {
    return ((await req.json?.()) ?? {}) as Doc
  } catch {
    return {}
  }
}

// What students may fill in for each section (everything else is admin-only).
const STUDENT_FIELDS: Record<PostType, string[]> = {
  news: ['title', 'summary', 'body', 'category', 'image'],
  events: ['title', 'summary', 'body', 'category', 'image', 'startsAt', 'endsAt', 'venue', 'registerUrl'],
  opportunities: ['title', 'summary', 'body', 'image', 'kind', 'organisation', 'deadline', 'amount', 'location', 'applyUrl'],
  articles: ['title', 'summary', 'body', 'category', 'image', 'authorYear'],
  listings: ['title', 'summary', 'body', 'image', 'kind', 'price', 'priceFrom', 'location', 'contactPhone', 'whatsapp'],
  'media-items': ['title', 'summary', 'kind', 'url', 'platform', 'image'],
}

const SORT: Partial<Record<PostType, string>> = { events: 'startsAt', opportunities: 'deadline' }

// ── Endpoints ──────────────────────────────────────────────────────────────

export const mobileEndpoints: Endpoint[] = [
  {
    path: '/mobile/universities',
    method: 'get',
    handler: async (req) => {
      const { docs } = await req.payload.find({
        collection: 'universities',
        where: { active: { equals: true } },
        sort: 'name',
        depth: 1,
        pagination: false,
      })
      return json(docs.map((u) => toUniversity(req, u)))
    },
  },
  {
    path: '/mobile/social-links',
    method: 'get',
    handler: async (req) => {
      const global = (await req.payload.findGlobal({ slug: 'social-links' })) as { links?: Doc[] }
      return json((global.links ?? []).map(({ platform, handle, url }) => ({ platform, handle, url })))
    },
  },
  {
    // ?university=<id>|all &category= &kind= &q= &featured=1
    path: '/mobile/content/:type',
    method: 'get',
    handler: async (req) => {
      const type = req.routeParams?.type
      if (!isPostType(type)) return fail('Unknown section.', 404)
      const q = req.searchParams
      const and: Where[] = [{ status: { equals: 'approved' } }]

      const university = q.get('university')
      if (university && university !== 'all') {
        // A campus sees its own posts plus nationwide ones.
        and.push({ or: [{ university: { equals: university } }, { university: { exists: false } }] })
      }
      for (const key of ['category', 'kind'] as const) {
        const value = q.get(key)
        if (value) and.push({ [key]: { equals: value } })
      }
      if (q.get('featured')) and.push({ featured: { equals: true } })
      const search = q.get('q')?.trim()
      if (search) and.push({ or: [{ title: { like: search } }, { summary: { like: search } }] })
      if (type === 'events' && !q.get('past')) {
        and.push({ startsAt: { greater_than_equal: new Date(Date.now() - 86_400_000).toISOString() } })
      }

      const { docs } = await req.payload.find({
        collection: type,
        where: { and },
        sort: SORT[type] ?? '-publishedAt',
        depth: 1,
        limit: 100,
      })
      return json(docs.map((d) => toPost(req, type, d as unknown as Doc)))
    },
  },
  {
    path: '/mobile/content/:type/:id',
    method: 'get',
    handler: async (req) => {
      const type = req.routeParams?.type
      if (!isPostType(type)) return fail('Unknown section.', 404)
      const doc = (await req.payload
        .findByID({ collection: type, id: String(req.routeParams?.id), depth: 1 })
        .catch(() => null)) as Doc | null
      if (!doc || doc.status !== 'approved') return fail('Not found.', 404)
      return json(toPost(req, type, doc))
    },
  },
  {
    path: '/mobile/me',
    method: 'get',
    handler: async (req) => {
      const r = await requireProfile(req)
      if ('error' in r) return r.error
      return json(toMe(req, r.profile))
    },
  },
  {
    path: '/mobile/me',
    method: 'patch',
    handler: async (req) => {
      const r = await requireProfile(req)
      if ('error' in r) return r.error
      const body = await readBody(req)
      const data: Doc = {}
      if (typeof body.name === 'string') data.name = body.name.trim().slice(0, 80)
      if (body.universityId !== undefined) data.university = body.universityId ? Number(body.universityId) : null
      const updated = await req.payload.update({
        collection: 'profiles',
        id: r.profile.id,
        data,
        depth: 1,
        overrideAccess: true,
      })
      return json(toMe(req, updated as unknown as Profile))
    },
  },
  {
    // multipart/form-data with a "file" field → { id, url }
    path: '/mobile/upload',
    method: 'post',
    handler: async (req) => {
      const r = await requireProfile(req)
      if ('error' in r) return r.error
      if (r.profile.banned) return fail('Your account cannot post right now.', 403)
      await addDataAndFileToRequest(req)
      const file = req.file
      if (!file) return fail('No image received.')
      if (!file.mimetype.startsWith('image/')) return fail('Only images can be uploaded.')
      if (file.size > 8 * 1024 * 1024) return fail('Images must be under 8 MB.')
      const media = await req.payload.create({
        collection: 'media',
        data: { alt: `Uploaded by student ${r.profile.id}` },
        file,
        overrideAccess: true,
      })
      return json({ id: String(media.id), url: imageUrl(req, media) })
    },
  },
  {
    // { type, ...fields, imageId? } → the new post (pending, except Marketplace)
    path: '/mobile/posts',
    method: 'post',
    handler: async (req) => {
      const r = await requireProfile(req)
      if ('error' in r) return r.error
      const { profile } = r
      if (profile.banned) return fail('Your account cannot post right now.', 403)
      const universityId = relId(profile.university)
      if (!universityId) return fail('Choose your university first.')

      const body = await readBody(req)
      const type = body.type
      if (!isPostType(type)) return fail('Unknown section.')
      if (typeof body.title !== 'string' || !body.title.trim()) return fail('Please add a title.')

      const data: Doc = {}
      for (const key of STUDENT_FIELDS[type]) {
        const value = key === 'image' ? body.imageId : body[key]
        if (value !== undefined && value !== null && value !== '') data[key] = value
      }
      if (data.image) data.image = Number(data.image)
      const isListing = type === 'listings'
      Object.assign(data, {
        university: universityId,
        author: profile.id,
        authorName: profile.name || undefined,
        status: isListing ? 'approved' : 'pending',
        featured: false,
        publishedAt: new Date().toISOString(),
      })

      try {
        const created = await req.payload.create({ collection: type, data: data as never, depth: 1, overrideAccess: true })
        return json(toPost(req, type, created as unknown as Doc, true), 201)
      } catch (e) {
        return fail(e instanceof Error ? e.message : 'Could not save your post.')
      }
    },
  },
  {
    path: '/mobile/my-posts',
    method: 'get',
    handler: async (req) => {
      const r = await requireProfile(req)
      if ('error' in r) return r.error
      const lists = await Promise.all(
        POST_TYPES.map(async (type) => {
          const { docs } = await req.payload.find({
            collection: type,
            where: { author: { equals: r.profile.id } },
            sort: '-createdAt',
            depth: 1,
            limit: 50,
            overrideAccess: true,
          })
          return docs.map((d) => toPost(req, type, d as unknown as Doc, true))
        }),
      )
      return json(
        lists.flat().sort((a, b) => String(b.publishedAt ?? '').localeCompare(String(a.publishedAt ?? ''))),
      )
    },
  },
  {
    // { listingId, reason, details? }
    path: '/mobile/reports',
    method: 'post',
    handler: async (req) => {
      const r = await requireProfile(req)
      if ('error' in r) return r.error
      const body = await readBody(req)
      const listingId = String(body.listingId ?? '')
      const listing = (await req.payload
        .findByID({ collection: 'listings', id: listingId, depth: 0, overrideAccess: true })
        .catch(() => null)) as Doc | null
      if (!listing) return fail('Listing not found.', 404)

      const already = await req.payload.count({
        collection: 'reports',
        where: { and: [{ listing: { equals: listing.id } }, { reporter: { equals: r.profile.id } }] },
        overrideAccess: true,
      })
      if (already.totalDocs > 0) return json({ ok: true })

      await req.payload.create({
        collection: 'reports',
        data: {
          listing: listing.id as number,
          reason: (['scam', 'prohibited', 'offensive', 'wrong'].includes(String(body.reason)) ? body.reason : 'other') as never,
          details: typeof body.details === 'string' ? body.details.slice(0, 1000) : undefined,
          reporter: r.profile.id as number,
          university: (relId(listing.university) as number) ?? undefined,
        },
        overrideAccess: true,
      })
      // Three reports hide the listing until an admin reviews it.
      const reportCount = Number(listing.reportCount ?? 0) + 1
      await req.payload.update({
        collection: 'listings',
        id: listing.id as number,
        data: { reportCount, ...(reportCount >= 3 && listing.status === 'approved' ? { status: 'pending' } : {}) },
        overrideAccess: true,
      })
      return json({ ok: true })
    },
  },
  {
    // { token }
    path: '/mobile/push-token',
    method: 'post',
    handler: async (req) => {
      const r = await requireProfile(req)
      if ('error' in r) return r.error
      const { token } = await readBody(req)
      if (typeof token !== 'string' || !token.startsWith('ExponentPushToken')) return fail('Invalid token.')
      const { docs } = await req.payload.find({
        collection: 'push-tokens',
        where: { token: { equals: token } },
        limit: 1,
        overrideAccess: true,
      })
      if (docs[0]) {
        await req.payload.update({ collection: 'push-tokens', id: docs[0].id, data: { profile: r.profile.id as number }, overrideAccess: true })
      } else {
        await req.payload.create({ collection: 'push-tokens', data: { token, profile: r.profile.id as number }, overrideAccess: true })
      }
      return json({ ok: true })
    },
  },
]
