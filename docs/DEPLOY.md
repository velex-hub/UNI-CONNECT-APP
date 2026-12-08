# Campus Connect: how it is deployed

Set up on 2026-12-08, following the GTSA pattern.

## Where everything lives
| Piece | Where |
|---|---|
| Code | GitHub: https://github.com/velex-hub/UNI-CONNECT-APP (public, branch `main`) |
| Dashboard + API | Vercel project `campus-connect-admin` (team velex-hub), root directory `admin`. Live: https://campus-connect-admin-lime.vercel.app (`/admin` to sign in) |
| Database | Neon Postgres. The **same** database is used locally and on Vercel (like GTSA) |
| Images | Vercel Blob store `campus-connect-media` (Frankfurt, public) |
| Sign-in | Clerk app "Campus-Connect" (development instance, `pk_test`/`sk_test`). Phone number and username are switched **off** |
| Phone app | Expo project `@velex-group/campus-connect`. `preview` profile = installable APK on channel `preview` |

## What happens when you push to `main`
- **Dashboard:** Vercel redeploys automatically (once the Vercel GitHub app has access to the repo).
- **Phone app:** `.eas/workflows/update-preview.yml` publishes an over-the-air update to the `preview` channel (once the repo is linked in Expo → Project settings → GitHub). Installed APKs pick it up the next time the app opens.
- Only JavaScript changes go over the air. After adding a package with native code, make a new APK: `npm run build:android:preview`.

## Settings (never commit real values)
- Vercel (production + preview): `DATABASE_URL`, `PAYLOAD_SECRET`, `CLERK_SECRET_KEY`, `BLOB_READ_WRITE_TOKEN`, `PUBLIC_SERVER_URL`.
- Expo environment (preview + production): `EXPO_PUBLIC_API_URL` (the Vercel address), `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`.
- Local: `.env` (app) and `admin/.env` (dashboard). Templates: `.env.example`, `admin/.env.example`.

## Database changes
There are no migration files yet (same as GTSA). When the dashboard's data structure changes (fields or collections in `admin/src`), run the dashboard locally once (`cd admin && npm run dev`). That updates the shared database before or right after the Vercel deploy. Before launch, switch to Payload migrations and a separate production database.

## Before the store listings
Clerk production instance (`pk_live`/`sk_live`), paid Neon plan, proper app icon, Firebase setup for Android push notifications, then `eas build --profile production` and `eas submit`.
