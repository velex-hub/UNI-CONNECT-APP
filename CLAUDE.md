# Campus Connect

A new React Native (Expo) app by Velex Group. It is separate from the GTSA app.

**At the start of every session, read `docs/BRIEF.md` first.** It holds the design source, the app sections and the open questions.

## Current task
Version 1 is scaffolded (see docs/ARCHITECTURE.md). Next steps, each needing the user's go-ahead because they touch third-party services:
1. Create a Clerk application (email + Google) and put the keys in `.env` / `admin/.env`.
2. Create the Neon database and Vercel project for `admin/`; deploy; run `npm run seed` in `admin/`.
3. Link the app to Expo (`npx eas-cli@latest init`), then make a development build with EAS.

The app (`src/`) runs in demo mode until those keys exist. The dashboard is in `admin/` (Payload CMS).

## Working style
- Keep replies short and in plain language, and do as much as possible per prompt. The user is not deeply technical.
- Ask before deploys, data deletion or changes to third-party settings. Never print secrets.
- Use Expo Router, and check the docs for the current Expo SDK version (https://docs.expo.dev/llms.txt). Install packages with `npx expo install`. Build with EAS, never locally.
