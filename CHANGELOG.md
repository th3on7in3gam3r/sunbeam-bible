# Changelog

## 1.1.0 (December 19, 2026)

**Safety**
- The children's screen-time lock no longer shows the starting PIN (1234). The parent area shows it only while it is still in use, with a reminder to choose a new one, and 1234 can't be chosen as the new PIN.
- After five wrong PIN tries, both PIN screens pause for a minute, doubling up to 15 minutes.
- The narration server limits new Gemini narrations per visitor and per day, so it can't be used to run up the bill, and no longer sends internal error details to the browser.
- Firestore error logs no longer include email addresses.

**Fixes**
- Screen time only counts while the app is on screen, not while it sits in a background tab.
- If the app is left open past midnight, the new day's time starts from zero and the reading streak continues.

**Speed**
- Story pictures converted to WebP: about 2.4 MB instead of 14 MB, with no visible change.
- Pictures are now bundled by Vite with cache-friendly names, so the build step that copied `src/assets` into `dist` is gone.
- Activities (reader, quizzes, verses, stickers, coloring, parents, prayer) load when opened, cutting the first download by about a quarter.

**Storybook reader**
- Each story opens on a hard green-and-gold cover with its picture and title; tapping it swings the cover open. Resuming a half-read story skips the cover.
- A soft shadow where the two pages meet (or along the left edge on phones), so the spread looks bound like a book.
- Stacked paper edges on both sides of the book: the left stack grows and the right stack shrinks as the child reads.
- When the device has "reduce motion" turned on, the cover fades instead of swinging, pages change almost instantly instead of curling, and confetti is skipped.

**Clean-up**
- Removed AI Studio boilerplate that tested a database path the security rules always deny, an unused week-key function, an unused PIN constant and the unused `autoprefixer` package.
- Internal helpers are no longer exported. Package renamed to `sunbeam-bible` 1.1.0.
- Added `npm run lint:rules` for the Firestore rules.

## December 18, 2026: storybook redesign

- New cream, forest-green and honey-gold storybook design with bundled Nunito and Fraunces fonts.
- Redesigned story shelf and top bar; live remaining screen time including parent-granted bonus minutes.
- PageFlip 2.0.7 reader with a taller book, warm paper and matching buttons.
- Illustrated covers for Jonah and Jesus Loves the Little Children, and a watercolor scene for "Blue Skies and Splashing Seas" in the Creation story.
- Switched to npm with a verified package-lock.json.

Not verified in either release: live Firebase sign-in and cloud sync, production deployment and Gemini narration with a real key.
