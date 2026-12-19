# Security Specification — Sunbeam Bible

## Data Invariants
1. Every document under `/families/{userId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. `ownerId` is immutable and must match both `request.auth.uid` and the path `{userId}` on every read/write.
3. No unauthenticated user or other authenticated user can read, list, create, update, or delete another family's profile, PIN hash, progress, or reading sessions.
4. `parentPinHash` must be a valid 64-character lowercase SHA-256 hex digest (raw 4-digit PINs are never persisted).
5. Numeric boundaries (`dailyLimitMinutes` 5–120, `bedtimeHour` 17–22, `todayMinutesUsed` 0–1440, `lastPageIndex` 0–10, `bestQuizScore` 0–10, `starsEarned` 0–5, `minutes` 0.1–180) are strictly validated.
6. Timestamps (`createdAt`, `updatedAt`) must strictly equal `request.time`.
7. Unknown/shadow fields are rejected via `keys().hasAll(...)` + `keys().hasOnly(...)` on create and `diff(existing()).affectedKeys().hasOnly(...)` on update.

## Dirty Dozen Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated read of `/families/userA`.
2. Authenticated User B attempting `get` on `/families/userA`.
3. User A creating `/families/userA` with `ownerId: "userB"` (identity spoofing).
4. User A creating `/families/userA` with shadow field `isAdmin: true` (shadow update).
5. User A creating `/families/userA` with raw PIN `"1234"` instead of 64-char SHA-256 hex.
6. User A setting `dailyLimitMinutes: 9999` (out-of-bounds value poisoning).
7. User A setting `childName` to a 500-char string (size poisoning).
8. User A updating `/families/userA` to change `ownerId` or `createdAt` (immutable field overwrite).
9. User A creating `/families/userA/storyProgress/creation` with client timestamp instead of `request.time`.
10. User A injecting a 200-char path ID on `/families/userA/storyProgress/<200 chars>` (ID poisoning).
11. User A creating `/families/userA/sessions/s1` when parent `/families/userA` does not exist (orphan write).
12. User A attempting to mutate or delete an append-only reading session or spoof `email_verified: false`.
