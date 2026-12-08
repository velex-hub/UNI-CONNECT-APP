# Campus Connect

A new React Native (Expo) app by Velex Group. It is separate from the GTSA app.

**At the start of every session, read `docs/BRIEF.md` first.** It holds the design source, the app sections and the open questions.

## Current task
Version 1 is live for testing: code on GitHub, dashboard on Vercel, Android preview APK with over-the-air updates. See docs/DEPLOY.md for where everything lives and how pushes deploy. Next: real content, a proper app icon, then store preparation (end of docs/DEPLOY.md).

## Working style
- Keep replies short and in plain language, and do as much as possible per prompt. The user is not deeply technical.
- Ask before deploys, data deletion or changes to third-party settings. Never print secrets.
- Use Expo Router, and check the docs for the current Expo SDK version (https://docs.expo.dev/llms.txt). Install packages with `npx expo install`. Build with EAS, never locally.
