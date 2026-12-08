import { createClerkClient, verifyToken } from '@clerk/backend'

const secretKey = process.env.CLERK_SECRET_KEY

export const isClerkConfigured = Boolean(secretKey)

const clerk = () => createClerkClient({ secretKey: secretKey! })

export type ClerkIdentity = { userId: string; email?: string }

/**
 * Verifies the Clerk session token the mobile app sends as `Authorization: Bearer <token>`.
 * Returns null when the token is missing or invalid.
 */
export async function getClerkIdentity(headers: Headers): Promise<ClerkIdentity | null> {
  if (!secretKey) return null
  const auth = headers.get('authorization')
  const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null
  if (!token) return null

  try {
    const claims = await verifyToken(token, { secretKey })
    return { userId: claims.sub }
  } catch {
    return null
  }
}

/** Best-effort lookup of the user's primary email, stored on registrations for admins. */
export async function getClerkEmail(userId: string): Promise<string | undefined> {
  return (await getClerkUser(userId))?.email
}

export type ClerkUserSummary = {
  firstName: string
  lastName: string
  email?: string
  imageUrl?: string
  /** Phone entered at sign-up (stored in Clerk unsafeMetadata). */
  phone?: string
}

/** Basic account details from Clerk, used to start a user's profile. */
export async function getClerkUser(userId: string): Promise<ClerkUserSummary | null> {
  if (!secretKey) return null
  try {
    const user = await clerk().users.getUser(userId)
    const phone = user.unsafeMetadata?.phone
    return {
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      email: user.primaryEmailAddress?.emailAddress,
      imageUrl: user.imageUrl,
      phone: typeof phone === 'string' ? phone : undefined,
    }
  } catch {
    return null
  }
}

/** Permanently deletes the user's Clerk account (used by "Delete my account"). */
export async function deleteClerkUser(userId: string): Promise<void> {
  await clerk().users.deleteUser(userId)
}
