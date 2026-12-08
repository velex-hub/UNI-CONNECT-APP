# Campus Connect

A Velex Group app that brings campus news, events, opportunities, student articles, a marketplace and media from Kenyan universities into one place.

- `src/` — the phone app (Expo SDK 58, Expo Router)
- `admin/` — the dashboard and API (Payload CMS on Next.js, deployed to Vercel, data in Neon Postgres)
- `docs/` — the brief, architecture notes and design reference screenshots

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how it fits together.

## Run the app (demo mode)

```bash
npm install
npx expo start
```

Without a `.env` file the app runs in **demo mode**: you're signed in as a demo student and see built-in sample content. Copy `.env.example` to `.env` and fill it in to use real sign-in and live data.

Native features (sign-in with Google, notifications, photo picker) need a development build made with EAS: `npm run build:android:dev`. Never build locally.

## Run the dashboard

```bash
cd admin
cp .env.example .env   # fill in DATABASE_URL, PAYLOAD_SECRET, CLERK_SECRET_KEY
npm install
npm run dev            # http://localhost:3000/admin
npm run seed           # adds the list of Kenyan universities
```

The first admin account you create becomes the super admin.
