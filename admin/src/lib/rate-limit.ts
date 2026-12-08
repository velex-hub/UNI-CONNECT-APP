import type { Endpoint, PayloadRequest } from 'payload'

/*
 * Request rate limiting for the mobile API (/api/mobile/*).
 *
 * Sign-in itself is protected by Clerk (account lockout after repeated wrong
 * passwords) and the dashboard login by Payload (maxLoginAttempts). This guards
 * the API against floods and scripted abuse.
 *
 * Counters live in memory per server instance. Vercel reuses warm instances, so
 * this stops floods from one source; it is not a global quota. If a shared limit
 * is ever needed, swap `hit()` for a Redis/Upstash counter — callers stay the same.
 */

type Rule = { limit: number; windowMs: number }

const MINUTE = 60_000

/** Signed-in users: keyed by their account, so students sharing campus Wi-Fi don't block each other. */
const USER_RULES = {
  read: { limit: 240, windowMs: MINUTE },
  write: { limit: 40, windowMs: MINUTE },
} satisfies Record<string, Rule>

/** Anonymous traffic: keyed by IP. Generous, because a whole campus can share one IP. */
const IP_RULES = {
  read: { limit: 600, windowMs: MINUTE },
  write: { limit: 60, windowMs: MINUTE },
} satisfies Record<string, Rule>

/** Extra-sensitive routes get their own, tighter budget. */
const ROUTE_RULES: Record<string, Rule> = {
  'post /mobile/posts': { limit: 15, windowMs: 60 * MINUTE },
  'post /mobile/upload': { limit: 20, windowMs: 60 * MINUTE },
  'post /mobile/reports': { limit: 20, windowMs: 60 * MINUTE },
  'post /mobile/push-token': { limit: 20, windowMs: 10 * MINUTE },
}

const buckets = new Map<string, { count: number; resetAt: number }>()
let lastSweep = Date.now()

/** Counts one request against `key`; returns seconds to wait when over the limit. */
function hit(key: string, rule: Rule, now = Date.now()): number | null {
  if (now - lastSweep > MINUTE) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
    lastSweep = now
  }
  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + rule.windowMs })
    return null
  }
  bucket.count += 1
  return bucket.count > rule.limit ? Math.ceil((bucket.resetAt - now) / 1000) : null
}

function clientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || headers.get('x-real-ip') || 'unknown'
}

/**
 * Reads the user id from the Bearer token WITHOUT verifying it — only to pick a
 * rate-limit bucket. Endpoints still verify the token before trusting it, and a
 * forged id only buys a bucket of its own, still capped by the per-IP ceiling.
 */
function tokenSubject(headers: Headers): string | null {
  const auth = headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) return null
  try {
    const payload = auth.slice(7).split('.')[1]
    const { sub } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { sub?: unknown }
    return typeof sub === 'string' && sub.length < 100 ? sub : null
  } catch {
    return null
  }
}

/** Per-IP ceiling across everything, so rotating fake tokens can't bypass limits. */
const IP_CEILING: Rule = { limit: 1500, windowMs: MINUTE }

function tooMany(retryAfter: number): Response {
  return Response.json(
    { error: 'Too many requests. Please wait a moment and try again.' },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } },
  )
}

/** Returns a 429 response when the request is over a limit, otherwise null. */
export function checkRateLimit(req: PayloadRequest, method: string, path: string): Response | null {
  const ip = clientIp(req.headers)
  const kind = method === 'get' ? 'read' : 'write'
  const route = `${method} ${path}`
  const subject = tokenSubject(req.headers)
  const who = subject ? `u:${subject}` : `ip:${ip}`

  const checks: Array<[string, Rule]> = [[`ceiling:${ip}`, IP_CEILING]]
  checks.push(subject ? [`${who}:${kind}`, USER_RULES[kind]] : [`${who}:${kind}`, IP_RULES[kind]])
  if (ROUTE_RULES[route]) checks.push([`${who}:${route}`, ROUTE_RULES[route]])

  for (const [key, rule] of checks) {
    const wait = hit(key, rule)
    if (wait !== null) return tooMany(wait)
  }
  return null
}

/** Wraps every endpoint's handler with the rate limiter. */
export function withRateLimit(endpoints: Endpoint[]): Endpoint[] {
  return endpoints.map((endpoint) => ({
    ...endpoint,
    handler: async (req) => {
      const blocked = checkRateLimit(req, endpoint.method, endpoint.path)
      return blocked ?? endpoint.handler(req)
    },
  }))
}

/** Exposed for tests. */
export const __resetRateLimits = () => buckets.clear()
