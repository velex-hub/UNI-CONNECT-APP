import type { Payload } from 'payload'

/*
 * Push notifications through Expo's push service. The app registers its Expo
 * push token (POST /api/mobile/push-token). Android delivery also needs FCM
 * credentials uploaded to the Expo project (done once, in the Expo dashboard).
 */

type Message = { title: string; body: string; data?: Record<string, string> }

export async function sendPush(tokens: string[], message: Message) {
  if (tokens.length === 0) return
  // Expo accepts up to 100 messages per request.
  for (let i = 0; i < tokens.length; i += 100) {
    const batch = tokens.slice(i, i + 100).map((to) => ({ to, sound: 'default', ...message }))
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(batch),
    })
  }
}

export async function notifyProfile(payload: Payload, profileId: number | string, message: Message) {
  const { docs } = await payload.find({
    collection: 'push-tokens',
    where: { profile: { equals: profileId } },
    limit: 20,
    overrideAccess: true,
    depth: 0,
  })
  await sendPush(
    docs.map((d) => d.token as string),
    message,
  )
}
