# Campus Connect: starting brief

This is a new React Native (Expo) app by Velex Group. It is separate from the GTSA app.

## Source design
- Excalidraw board: https://excalidraw.com/#json=LQWBwa99ZkE31EOE8Fs-8,FJxugLT9wo29i3HOSW2cVA
- The board's layout and labels could be read. Its 8 reference screenshots could not be downloaded (Excalidraw storage returned 403), so ask the user for exported PNGs.

## What the board shows
The app is titled **CAMPUS CONNECT**, with a top-level navigation of six sections:

1. **News**: the home feed, with 2 reference images (wide + phone)
2. **Events**: 1 image
3. **Opportunities**: jobs, internships, scholarships (assumed), 1 image
4. **Articles**: 1 image
5. **Market / Marketplace**: student buy/sell (assumed), 1 image
6. **Media**: photos/videos (assumed), 2 images

## Confirmed with the user (2026-12-07)
- **Problem:** campus info (news, events, opportunities) is scattered across WhatsApp, notice boards and emails. The app puts it all in one place.
- **Audience:** many universities. Users pick their campus and see that campus's content.
- **Posting:** students can post too, but an admin approves posts before they go live.
- **Stack:** reuse the GTSA stack: Expo + Expo Router, Clerk, a Payload CMS dashboard on Vercel, Neon Postgres, and EAS builds/OTA.

## Reference screenshots (docs/reference/)
Downloaded from the board (https://excalidraw.com/#json=xN-LLI8Bak1LeGBltHBGt,waV-jrU37j8tmiVEOhviKA) on 2026-12-07. Several mockups are branded "Campus Pulse" (orange + black, Kenyan universities); the rest are generic inspiration.

- **News** (`1-news-wide.png`, `1-news-phone.png`): greeting + search, Featured carousel, category chips (Sport, Politics, Education…), "Most Read" list. Article page has a hero image, author, views, bookmark, share and comments. Author profile has follow (inspiration only).
- **Events** (`2-events.png`): hero banner, search for "universities or events", **All Universities** directory, **My Events** (saved), a **monthly calendar** with dots on event days, "Upcoming this week" count, and an upcoming list (date, image, category tag, university, time, bookmark).
- **Opportunities** (`3-opportunities.png`): search + saved, category tiles **Scholarships / Internships / Jobs**, featured cards (organisation logo, title, deadline, amount, number of winners, posted time, bookmark), and tips articles.
- **Articles** (`4-articles.png`): student journalism in the "Campus Chronicle" style: byline "By Name, Year at University", categories (News, Arts & Entertainment, Sports, Science, Opinion), date.
- **Marketplace** (`5-market.png`): search, **Products / Services / Businesses**, "Choose your university" or **browse the national marketplace**, cards with price in **KSh**, location, favourite and **Contact Seller**, plus "List Your Business". Bottom tabs: Home, Marketplace, Events, Opportunities, More.
- **Media** (`6-media-a.png` web, `6-media-b.png` phone): **Videos (YouTube & TikTok)**, **Podcasts**, **Campus Stories**, **Social Connect** (links to social accounts). Videos are links/embeds, not uploads.

Takeaways: users browse nationwide **and** filter by university; saving/bookmarking appears in every section; prices in KSh.

## Decisions (2026-12-07)
- Look: Campus Pulse orange/black style, named Campus Connect.
- Marketplace listings go live straight away, with a report button.
- Architecture approved: see docs/ARCHITECTURE.md.
- Comments and follow-author: not answered yet, so left out of version 1 (ask before adding).

## Status
Version 1 scaffolded (app + dashboard), runs in demo mode. Next: create the services (Clerk app, Neon database, Vercel project, Expo/EAS project), then a development build.
