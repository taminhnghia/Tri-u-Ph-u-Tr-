# Security Specification — Triệu Phú Đấu Trí

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` stores `email` and private inventory/cloud save data. Only the authenticated verified owner (`request.auth.uid == userId`) can `get`, `create`, or `update` their own profile. Listing `/users` is strictly denied.
2. **Leaderboard Integrity**: `/leaderboard/{userId}` contains zero PII. Authenticated users may `get` or `list` (constrained by `resource.data.bestScore >= 0`). Only the verified owner (`request.auth.uid == userId`) can create or update their own entry, and `userId` / `createdAt` remain immutable.
3. **Reward Claim Immutability**: `/rewardClaims/{claimId}` records claimed rewards. Claims must reference an existing `/users/{userId}` profile belonging to `request.auth.uid`, enforce server timestamp `claimedAt == request.time`, and are immutable after creation (no updates or deletes).
4. **Strict Volumetric & Schema Bounds**: Every string has a `.size()` limit, every integer is bounded within realistic game limits, arrays (`unlockedRewards`, `downloadedPackIds`) are capped at `<= 30` elements with first-element type checks, and no extra shadow keys are permitted.
5. **Temporal Integrity**: `createdAt`, `updatedAt`, and `claimedAt` must equal `request.time`.
6. **Production User Data Lock (Monotonic Protection)**: Updates to `/users/{userId}` can never delete profiles (`allow delete: if false`), never remove previously owned permanent unlocks (`unlockedRewards`, `unlockedThemes`, `achievements`, `claimedSeasonTiers`, `defeatedBosses`), never regress career high-water marks (`gamesPlayed`, `totalWins`, `bestScore`, `highestLevel`, `seasonXp`, `tournamentCups`, `blitzBestScore`, `royaleWins`, `endlessBestStreak`, `summitBestScore`, `jeopardyBestScore`, `worldTourStars`), and cap single-write `goldCoins` increases to `existing.goldCoins + 100000`.
7. **Immutable Append-Only Transaction Ledger**: `/users/{userId}/transactions/{txId}` records all Gold/Shop/Reward transactions. Only the verified owner can `get`, `list` (bound to `resource.data.userId == request.auth.uid`), or `create` (with `createdAt == request.time` and parent user existence check). Both `update` and `delete` are strictly denied (`if false`).

## 2. The "Dirty Dozen+" Adversarial Payloads
1. **PII Leak (Read Another User)**: `GET /users/victim_uid` as `attacker_uid` -> `PERMISSION_DENIED`.
2. **User Collection Scraping**: `LIST /users` as `attacker_uid` -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Profile Create**: `CREATE /users/attacker_uid` with `{ uid: "victim_uid", ... }` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: `CREATE /users/attacker_uid` with extra key `{ isAdmin: true, ... }` -> `PERMISSION_DENIED`.
5. **Unverified Email Write**: `CREATE /users/attacker_uid` with `email_verified: false` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: `CREATE /users/invalid!id$$$` or 200-char ID -> `PERMISSION_DENIED`.
7. **Value Poisoning (Negative/Overflow Gold)**: `UPDATE /users/attacker_uid` setting `goldCoins: 9999999999` or `"hacked"` -> `PERMISSION_DENIED`.
8. **Immutable Field Tampering**: `UPDATE /users/attacker_uid` modifying `createdAt` or `uid` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: `CREATE /leaderboard/attacker_uid` with client-forged `createdAt` != `request.time` -> `PERMISSION_DENIED`.
10. **Leaderboard Hijack**: `UPDATE /leaderboard/victim_uid` as `attacker_uid` -> `PERMISSION_DENIED`.
11. **Array Exhaustion**: `UPDATE /users/attacker_uid` with 50 entries in `unlockedRewards` -> `PERMISSION_DENIED`.
12. **Reward Claim Tampering / Orphan**: `CREATE /rewardClaims/claim_1` without existing `/users/{uid}` or `UPDATE /rewardClaims/claim_1` -> `PERMISSION_DENIED`.
13. **Accidental / Malicious Asset Wipe on Update**: `UPDATE /users/owner_uid` clearing `unlockedThemes` or resetting `gamesPlayed: 0` -> `PERMISSION_DENIED`.
14. **Transaction Ledger Tampering**: `UPDATE` or `DELETE /users/owner_uid/transactions/tx_1` or `GET /users/victim_uid/transactions/tx_1` -> `PERMISSION_DENIED`.

