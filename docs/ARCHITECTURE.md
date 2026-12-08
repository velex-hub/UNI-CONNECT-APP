# Campus Connect: architecture

Approved by the user on 2026-12-07. Reuses the GTSA stack.

## Pieces
| Part | Tech | Where |
|---|---|---|
| Phone app | Expo SDK 58 + Expo Router, TypeScript, Poppins font, orange/black theme | `src/` |
| Dashboard + API | Payload CMS 3 on Next.js | `admin/` → Vercel |
| Database | Postgres | Neon |
| Images | Vercel Blob (local `admin/media` in development) | |
| Sign-in | Clerk (email + password, Google) | |
| Builds / updates | EAS Build + EAS Update | |
| Push | Expo push service, sent from the dashboard | |

## App navigation
- `index` routes to: `(auth)/welcome` (signed out) → `choose-university` (no campus yet) → `(tabs)/home`.
- Bottom tabs (as in the Marketplace mockup): **Home** (News) · **Marketplace** · **Events** · **Opportunities** · **More**.
- **More**: Articles, Media, Post something, My posts, Saved, Change university, Sign out.
- Shared pages: `post/[type]/[id]` (one detail page for every section), `submit` (posting form), `universities` (switch campus being browsed), `report/[id]` (report a listing), `saved`, `my-posts`.

## Campus filter
Each student has a **home** university (saved on their profile). Every list has a "Showing: …" switcher: their campus (the default), another campus, or **All Kenyan universities**. A campus feed includes that campus's posts plus nationwide posts (posts with no university).

## Data (Payload collections)
- **Content** (same base fields: title, university, category, image, summary, body, status, rejection reason, featured, published, author):
  `news`, `events` (starts/ends, venue, registration link), `opportunities` (type, organisation, deadline, value, awards, location, apply link), `articles` (author year/course), `listings` (type, price KSh, "from", location, phone, WhatsApp, report count), `media-items` (video/podcast/story, link, platform, duration).
- `universities`, `profiles` (students, linked by Clerk id), `reports`, `push-tokens`, `media` (uploads), `users` (dashboard admins), global `social-links`.

## Posting and approval
- Admin posts from the dashboard go live immediately.
- Student posts from the app arrive as **Pending**; the campus admin approves or rejects; the student gets a push notification.
- **Marketplace** listings go live straight away. 3 reports hide a listing (back to Pending) until an admin reviews it.
- Admins can block a student from posting (`profiles.banned`).

## Dashboard roles
- **Super admin** (Velex): everything, including nationwide posts. The first account created becomes super admin.
- **Campus admin**: only their university's content, students and reports.

## Mobile API (`/api/mobile/*`, see `admin/src/endpoints/mobile.ts`)
`GET universities`, `GET social-links`, `GET content/:type` (filters: university, category, kind, q, featured), `GET content/:type/:id`, `GET/PATCH me`, `POST upload`, `POST posts`, `GET my-posts`, `POST reports`, `POST push-token`. Rate-limited per user/IP.

## Demo mode
Without `EXPO_PUBLIC_API_URL` the app uses `src/lib/api/sample-data.ts`; without `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` it skips sign-in. Lets every screen be tried before any service is set up.

## Deferred (not in version 1)
Comments and "follow author" (seen in the News inspiration mockup), in-app chat with sellers (WhatsApp/call is used instead), payments.
