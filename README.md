# Sunbeam Bible

An illustrated children's Bible storybook with audio narration, interactive reading, memory verses, quizzes, stickers, coloring, bedtime prayer and family controls.

## Run locally

Requires Node.js 22.12+ (tested with Node 24) and npm.

```sh
npm ci
npm run dev
```

Open the URL printed in your terminal. The existing application defaults to port 3000.

For Gemini studio narration, set `GEMINI_API_KEY` in a private `.env` file (see `.env.example`). Never commit a real key. The existing Firebase configuration and family permissions are unchanged. Google sign-in and cloud synchronization require the existing Firebase project and an authorized domain.

## Checks

```sh
npm run lint        # TypeScript
npm run lint:rules  # Firestore security rules
npm run build
```

The browser build is written to `dist/`. `npm run preview` serves only the static frontend (no narration server). For the full app in production, build first, then run `NODE_ENV=production npm start`.

## Parent PIN

New families start with the PIN 1234. The parent area asks the grown-up to choose their own, and the children's lock screen never shows the starting PIN. After five wrong tries, PIN entry pauses for a minute, then longer.

## Studio narration limits

Each new Gemini narration costs credits, so the server allows 60 new narrations per visitor every 10 minutes and 3,000 per day (change with `TTS_PER_VISITOR_LIMIT` and `TTS_DAILY_LIMIT`). Repeated narrations come from the cache and are free. When a limit is reached, the app quietly uses the device's own voice.

See CHANGELOG.md for what changed in each release.
