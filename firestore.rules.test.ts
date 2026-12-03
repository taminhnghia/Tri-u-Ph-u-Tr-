/**
 * Security Rules Verification Spec — Dirty Dozen Payload Assertions
 * Validates that all 12 adversarial payloads fail against firestore.rules invariants.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  actorUid: string | null;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const dirtyDozenSecurityCases: SecurityTestCase[] = [
  {
    id: 1,
    name: 'PII Leak: Read another user profile',
    operation: 'get',
    path: '/users/victim_user_1',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) on /users/{userId}',
  },
  {
    id: 2,
    name: 'User Collection Scraping: List /users',
    operation: 'list',
    path: '/users',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow list: if false on /users/{userId}',
  },
  {
    id: 3,
    name: 'Identity Spoofing: Mismatched uid on profile create',
    operation: 'create',
    path: '/users/attacker_user_2',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { uid: 'victim_user_1', displayName: 'Spoof' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidUserProfile checks data.uid == request.auth.uid',
  },
  {
    id: 4,
    name: 'Shadow Field Injection: Extra isAdmin field',
    operation: 'create',
    path: '/users/attacker_user_2',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { uid: 'attacker_user_2', isAdmin: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'data.keys().hasOnly(...) in isValidUserProfile',
  },
  {
    id: 5,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/users/attacker_user_2',
    actorUid: 'attacker_user_2',
    emailVerified: false,
    payload: { uid: 'attacker_user_2', displayName: 'Unverified' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 6,
    name: 'ID Poisoning: Malformed document ID',
    operation: 'create',
    path: '/users/bad$id!with/symbols',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { uid: 'attacker_user_2' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(userId) regex ^[a-zA-Z0-9_\\-]+$ and size <= 128',
  },
  {
    id: 7,
    name: 'Value Poisoning: Overflow goldCoins value',
    operation: 'update',
    path: '/users/attacker_user_2',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { goldCoins: 999999999 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'data.goldCoins >= 0 && data.goldCoins <= 100000000 in isValidUserProfile',
  },
  {
    id: 8,
    name: 'Immutable Field Tampering: Modifying createdAt',
    operation: 'update',
    path: '/users/attacker_user_2',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'affectedKeys().hasOnly(...) excludes uid and createdAt, plus incoming().createdAt == existing().createdAt',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery on Leaderboard',
    operation: 'create',
    path: '/leaderboard/attacker_user_2',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { userId: 'attacker_user_2', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 10,
    name: 'Leaderboard Hijack: Updating another player entry',
    operation: 'update',
    path: '/leaderboard/victim_user_1',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { bestScore: 0 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) and data.userId == request.auth.uid',
  },
  {
    id: 11,
    name: 'Array Exhaustion: Over 30 items in unlockedRewards',
    operation: 'update',
    path: '/users/attacker_user_2',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { unlockedRewards: Array.from({ length: 50 }, (_, i) => `r_${i}`) },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isBoundedStringList(data.unlockedRewards, 30)',
  },
  {
    id: 12,
    name: 'Reward Claim Tampering: Updating immutable claim',
    operation: 'update',
    path: '/rewardClaims/claim_1',
    actorUid: 'attacker_user_2',
    emailVerified: true,
    payload: { goldBonus: 999999 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow update, delete: if false on /rewardClaims/{claimId}',
  },
];
