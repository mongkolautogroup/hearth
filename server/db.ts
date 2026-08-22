import { getDatabase } from "@netlify/database";
import type {
  ChatMessage,
  DatePlan,
  InsertProfile,
  InsertUser,
  Match,
  Profile,
  SafetyReport,
  User,
  VerificationRequest,
} from "../drizzle/schema";
import { canAccessMatch, rankRoleBasedSuggestions } from "./matchingPolicy";
import type { SafetyAssessment } from "./safety";
import type { KycOutcome } from "./kyc/types";
import { syncHearthProfileToTeable } from "./integrations/teable";

type Row = Record<string, unknown>;
type NativeDatabase = ReturnType<typeof getDatabase>;
type Database = Omit<NativeDatabase, "sql"> & {
  sql: Omit<NativeDatabase["sql"], "unsafe"> & {
    unsafe: <T extends Row = Row>(query: string, params?: unknown[]) => Promise<T[]>;
  };
};

const toNumber = (value: unknown) => Number(value);
const toDate = (value: unknown) => (value instanceof Date ? value : new Date(String(value)));
const toNullableDate = (value: unknown) => (value ? toDate(value) : null);
const toNullableString = (value: unknown) => (typeof value === "string" ? value : value == null ? null : String(value));
const toStringArray = (value: unknown) => (Array.isArray(value) ? value.map(String) : null);

function database(): Database {
  return getDatabase() as unknown as Database;
}

export async function getDb() {
  try {
    return database();
  } catch {
    return null;
  }
}

function requireDb(): Database {
  try {
    return database();
  } catch {
    throw new Error("Netlify Database is unavailable");
  }
}

function asUser(row: Row): User {
  return {
    id: toNumber(row.id),
    openId: String(row.openId),
    name: toNullableString(row.name),
    email: toNullableString(row.email),
    loginMethod: toNullableString(row.loginMethod),
    role: row.role === "admin" ? "admin" : "user",
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
    lastSignedIn: toDate(row.lastSignedIn),
  };
}

function asProfile(row: Row): Profile {
  return {
    id: toNumber(row.id),
    userId: toNumber(row.userId),
    displayName: String(row.displayName),
    age: row.age == null ? null : toNumber(row.age),
    gender: toNullableString(row.gender),
    memberRole: row.memberRole === "chooser" || row.memberRole === "chosen" ? row.memberRole : null,
    relationshipIntent: row.relationshipIntent === "long_term" || row.relationshipIntent === "dating" || row.relationshipIntent === "friendship" || row.relationshipIntent === "undecided" ? row.relationshipIntent : null,
    bio: toNullableString(row.bio),
    city: toNullableString(row.city),
    languages: toStringArray(row.languages),
    interests: toStringArray(row.interests),
    photoUrl: toNullableString(row.photoUrl),
    identityStatus: row.identityStatus === "pending" || row.identityStatus === "verified" || row.identityStatus === "limited" ? row.identityStatus : "unverified",
    consentSafetyScan: Boolean(row.consentSafetyScan),
    privacyDiscoverable: Boolean(row.privacyDiscoverable),
    onboardingCompletedAt: toNullableDate(row.onboardingCompletedAt),
    safetyConsentAt: toNullableDate(row.safetyConsentAt),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

function asMatch(row: Row): Match {
  return { id: toNumber(row.id), firstUserId: toNumber(row.firstUserId), secondUserId: toNumber(row.secondUserId), status: row.status === "archived" || row.status === "unmatched" ? row.status : "active", createdAt: toDate(row.createdAt) };
}

function asMessage(row: Row): ChatMessage {
  return { id: toNumber(row.id), matchId: toNumber(row.matchId), senderUserId: toNumber(row.senderUserId), body: String(row.body), safetyRisk: row.safetyRisk === "low" || row.safetyRisk === "medium" || row.safetyRisk === "high" ? row.safetyRisk : "unknown", safetyFlags: toStringArray(row.safetyFlags), createdAt: toDate(row.createdAt) };
}

function asVerificationRequest(row: Row): VerificationRequest {
  return { id: toNumber(row.id), userId: toNumber(row.userId), status: row.status === "approved" || row.status === "rejected" || row.status === "submitted" ? row.status : "draft", providerReference: toNullableString(row.providerReference), consentedAt: toNullableDate(row.consentedAt), reviewedAt: toNullableDate(row.reviewedAt), createdAt: toDate(row.createdAt), updatedAt: toDate(row.updatedAt) };
}

function asSafetyReport(row: Row): SafetyReport {
  const category = row.category;
  return { id: toNumber(row.id), reporterUserId: toNumber(row.reporterUserId), targetUserId: toNumber(row.targetUserId), category: category === "scam" || category === "harassment" || category === "impersonation" || category === "inappropriate" ? category : "other", detail: toNullableString(row.detail), status: row.status === "reviewing" || row.status === "resolved" ? row.status : "received", priority: row.priority === "low" || row.priority === "high" || row.priority === "urgent" ? row.priority : "medium", reviewerUserId: row.reviewerUserId == null ? null : toNumber(row.reviewerUserId), resolutionNote: toNullableString(row.resolutionNote), createdAt: toDate(row.createdAt), updatedAt: toDate(row.updatedAt) };
}

function asDatePlan(row: Row): DatePlan {
  return { id: toNumber(row.id), userId: toNumber(row.userId), matchId: row.matchId == null ? null : toNumber(row.matchId), plannedAt: toDate(row.plannedAt), venueArea: String(row.venueArea), trustedContactName: String(row.trustedContactName), trustedContactPhone: String(row.trustedContactPhone), status: row.status === "checked_in" || row.status === "complete" || row.status === "cancelled" ? row.status : "planned", createdAt: toDate(row.createdAt), updatedAt: toDate(row.updatedAt) };
}

const userFields = `id, identity_id AS "openId", name, email, login_method AS "loginMethod", role, created_at AS "createdAt", updated_at AS "updatedAt", last_signed_in AS "lastSignedIn"`;
const profileFields = `id, user_id AS "userId", display_name AS "displayName", age, gender, member_role AS "memberRole", relationship_intent AS "relationshipIntent", bio, city, languages, interests, photo_url AS "photoUrl", identity_status AS "identityStatus", consent_safety_scan AS "consentSafetyScan", privacy_discoverable AS "privacyDiscoverable", onboarding_completed_at AS "onboardingCompletedAt", safety_consent_at AS "safetyConsentAt", created_at AS "createdAt", updated_at AS "updatedAt"`;

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("Netlify Identity ID is required for upsert");
  const sql = requireDb().sql;
  await sql.unsafe(
    `INSERT INTO users (identity_id, name, email, login_method, role, last_signed_in)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (identity_id) DO UPDATE SET
       name = COALESCE(EXCLUDED.name, users.name),
       email = COALESCE(EXCLUDED.email, users.email),
       login_method = COALESCE(EXCLUDED.login_method, users.login_method),
       role = EXCLUDED.role,
       last_signed_in = EXCLUDED.last_signed_in,
       updated_at = NOW()`,
    [user.openId, user.name ?? null, user.email ?? null, user.loginMethod ?? null, user.role ?? "user", user.lastSignedIn ?? new Date()],
  );
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.sql.unsafe<Row>(`SELECT ${userFields} FROM users WHERE identity_id = $1 LIMIT 1`, [openId]);
  return rows[0] ? asUser(rows[0]) : undefined;
}

export async function ensureProfile(userId: number, displayName?: string) {
  const db = requireDb();
  await db.sql.unsafe(`INSERT INTO profiles (user_id, display_name) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING`, [userId, (displayName || "สมาชิกใหม่").slice(0, 80)]);
  const rows = await db.sql.unsafe<Row>(`SELECT ${profileFields} FROM profiles WHERE user_id = $1 LIMIT 1`, [userId]);
  if (!rows[0]) throw new Error("Profile could not be created");
  return asProfile(rows[0]);
}

export async function getProfileByUserId(userId: number) {
  const rows = await requireDb().sql.unsafe<Row>(`SELECT ${profileFields} FROM profiles WHERE user_id = $1 LIMIT 1`, [userId]);
  return rows[0] ? asProfile(rows[0]) : undefined;
}

const profileColumnByField: Record<string, string> = { displayName: "display_name", age: "age", gender: "gender", memberRole: "member_role", relationshipIntent: "relationship_intent", bio: "bio", city: "city", languages: "languages", interests: "interests", photoUrl: "photo_url", identityStatus: "identity_status", consentSafetyScan: "consent_safety_scan", privacyDiscoverable: "privacy_discoverable", onboardingCompletedAt: "onboarding_completed_at", safetyConsentAt: "safety_consent_at" };

export async function updateProfile(userId: number, data: Omit<Partial<InsertProfile>, "id" | "userId">) {
  const db = requireDb();
  await ensureProfile(userId);
  for (const [field, value] of Object.entries(data)) {
    const column = profileColumnByField[field];
    if (column !== undefined) await db.sql.unsafe(`UPDATE profiles SET ${column} = $1, updated_at = NOW() WHERE user_id = $2`, [value, userId]);
  }
  const profile = await getProfileByUserId(userId);
  if (profile?.onboardingCompletedAt) await syncHearthProfileToTeable(profile);
  return profile;
}

export async function getOnboardingState(userId: number) {
  const profile = await ensureProfile(userId);
  return { completed: Boolean(profile.onboardingCompletedAt), profile };
}

export async function completeOnboarding(userId: number, input: {
  displayName: string;
  age: number;
  gender: string;
  memberRole: "chooser" | "chosen";
  relationshipIntent: "long_term" | "dating" | "friendship" | "undecided";
  city?: string;
  languages: string[];
  interests: string[];
  consentSafetyScan: boolean;
  privacyDiscoverable: boolean;
}) {
  await ensureProfile(userId, input.displayName);
  const now = new Date();
  await updateProfile(userId, { ...input, onboardingCompletedAt: now, safetyConsentAt: input.consentSafetyScan ? now : null });
  const state = await getOnboardingState(userId);
  await syncHearthProfileToTeable(state.profile);
  return state;
}

export async function hasCompletedOnboarding(userId: number) {
  return Boolean((await getProfileByUserId(userId))?.onboardingCompletedAt);
}

export async function listRoleBasedSuggestions(userId: number, limit: number) {
  const mine = await getProfileByUserId(userId);
  if (!mine?.memberRole || !mine.onboardingCompletedAt) return [];
  const rows = await requireDb().sql.unsafe<Row>(`SELECT ${profileFields} FROM profiles WHERE identity_status = 'verified' AND privacy_discoverable = TRUE`);
  return rankRoleBasedSuggestions(mine, rows.map(asProfile), userId, limit);
}

export async function recordSwipe(actorUserId: number, targetUserId: number, decision: "like" | "pass") {
  const sql = requireDb().sql;
  await sql.unsafe(`INSERT INTO swipes (actor_user_id, target_user_id, decision) VALUES ($1, $2, $3) ON CONFLICT (actor_user_id, target_user_id) DO UPDATE SET decision = EXCLUDED.decision, updated_at = NOW()`, [actorUserId, targetUserId, decision]);
  if (decision !== "like") return { matched: false as const, match: undefined };
  const reciprocal = await sql.unsafe<Row>(`SELECT id FROM swipes WHERE actor_user_id = $1 AND target_user_id = $2 AND decision = 'like' LIMIT 1`, [targetUserId, actorUserId]);
  if (!reciprocal[0]) return { matched: false as const, match: undefined };
  const [firstUserId, secondUserId] = [actorUserId, targetUserId].sort((a, b) => a - b);
  await sql.unsafe(`INSERT INTO matches (first_user_id, second_user_id) VALUES ($1, $2) ON CONFLICT (first_user_id, second_user_id) DO UPDATE SET status = 'active'`, [firstUserId, secondUserId]);
  const rows = await sql.unsafe<Row>(`SELECT id, first_user_id AS "firstUserId", second_user_id AS "secondUserId", status, created_at AS "createdAt" FROM matches WHERE first_user_id = $1 AND second_user_id = $2 LIMIT 1`, [firstUserId, secondUserId]);
  return { matched: true as const, match: rows[0] ? asMatch(rows[0]) : undefined };
}

export async function listMatchesForUser(userId: number) {
  const sql = requireDb().sql;
  const rows = await sql.unsafe<Row>(`SELECT id, first_user_id AS "firstUserId", second_user_id AS "secondUserId", status, created_at AS "createdAt" FROM matches WHERE (first_user_id = $1 OR second_user_id = $1) AND status = 'active' ORDER BY created_at DESC`, [userId]);
  const matches = rows.map(asMatch);
  if (!matches.length) return [];
  const peerIds = matches.map(match => (match.firstUserId === userId ? match.secondUserId : match.firstUserId));
  const profiles = await sql.unsafe<Row>(`SELECT ${profileFields} FROM profiles WHERE user_id = ANY($1::bigint[])`, [peerIds]);
  const profileByUser = new Map(profiles.map(row => { const profile = asProfile(row); return [profile.userId, profile]; }));
  return matches.map(match => ({ ...match, peer: profileByUser.get(match.firstUserId === userId ? match.secondUserId : match.firstUserId) ?? null }));
}

export async function isMatchParticipant(matchId: number, userId: number) {
  const rows = await requireDb().sql.unsafe<Row>(`SELECT id, first_user_id AS "firstUserId", second_user_id AS "secondUserId", status, created_at AS "createdAt" FROM matches WHERE id = $1 LIMIT 1`, [matchId]);
  return canAccessMatch(rows[0] ? asMatch(rows[0]) : undefined, userId);
}

export async function isMatchBlocked(matchId: number, userId: number) {
  const sql = requireDb().sql;
  const rows = await sql.unsafe<Row>(`SELECT id, first_user_id AS "firstUserId", second_user_id AS "secondUserId", status, created_at AS "createdAt" FROM matches WHERE id = $1 LIMIT 1`, [matchId]);
  const match = rows[0] ? asMatch(rows[0]) : undefined;
  if (!canAccessMatch(match, userId) || !match) return false;
  const peerId = match.firstUserId === userId ? match.secondUserId : match.firstUserId;
  const blocked = await sql.unsafe<Row>(`SELECT id FROM blocks WHERE (blocker_user_id = $1 AND blocked_user_id = $2) OR (blocker_user_id = $2 AND blocked_user_id = $1) LIMIT 1`, [userId, peerId]);
  return Boolean(blocked[0]);
}

export async function listMessages(matchId: number) {
  const rows = await requireDb().sql.unsafe<Row>(`SELECT id, match_id AS "matchId", sender_user_id AS "senderUserId", body, safety_risk AS "safetyRisk", safety_flags AS "safetyFlags", created_at AS "createdAt" FROM chat_messages WHERE match_id = $1 ORDER BY created_at ASC LIMIT 100`, [matchId]);
  return rows.map(asMessage);
}

export async function createMessage(matchId: number, senderUserId: number, body: string, safety: SafetyAssessment) {
  const rows = await requireDb().sql.unsafe<Row>(`INSERT INTO chat_messages (match_id, sender_user_id, body, safety_risk, safety_flags) VALUES ($1, $2, $3, $4, $5) RETURNING id, match_id AS "matchId", sender_user_id AS "senderUserId", body, safety_risk AS "safetyRisk", safety_flags AS "safetyFlags", created_at AS "createdAt"`, [matchId, senderUserId, body, safety.risk, safety.flags]);
  return rows[0] ? asMessage(rows[0]) : undefined;
}

export async function countRecentMessages(userId: number, since: Date) {
  const rows = await requireDb().sql.unsafe<Row>(`SELECT id FROM chat_messages WHERE sender_user_id = $1 AND created_at >= $2 LIMIT 12`, [userId, since]);
  return rows.length;
}

export async function submitVerificationRequest(userId: number) {
  const sql = requireDb().sql;
  await ensureProfile(userId);
  await sql.unsafe(`INSERT INTO verification_requests (user_id, status, consented_at) VALUES ($1, 'submitted', NOW())`, [userId]);
  await sql.unsafe(`UPDATE profiles SET identity_status = 'pending', updated_at = NOW() WHERE user_id = $1`, [userId]);
}

export async function recordExternalVerificationSession(input: { userId: number; providerId: string; externalReference: string }) {
  const sql = requireDb().sql;
  await ensureProfile(input.userId);
  await sql.unsafe(`INSERT INTO verification_requests (user_id, status, provider_reference, consented_at) VALUES ($1, 'submitted', $2, NOW())`, [input.userId, `${input.providerId}:${input.externalReference}`]);
  await sql.unsafe(`UPDATE profiles SET identity_status = 'pending', updated_at = NOW() WHERE user_id = $1`, [input.userId]);
}

export async function getLatestVerificationRequest(userId: number) {
  const rows = await requireDb().sql.unsafe<Row>(`SELECT id, user_id AS "userId", status, provider_reference AS "providerReference", consented_at AS "consentedAt", reviewed_at AS "reviewedAt", created_at AS "createdAt", updated_at AS "updatedAt" FROM verification_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`, [userId]);
  return rows[0] ? asVerificationRequest(rows[0]) : undefined;
}

export function getKycOutcomePersistence(outcome: KycOutcome) {
  return { requestStatus: (outcome === "approved" ? "approved" : outcome === "rejected" ? "rejected" : "submitted") as "submitted" | "approved" | "rejected", profileStatus: (outcome === "approved" ? "verified" : outcome === "rejected" ? "limited" : "pending") as "pending" | "verified" | "limited", shouldSetReviewedAt: outcome !== "pending" };
}

export async function applyExternalVerificationOutcome(externalReference: string, outcome: KycOutcome) {
  const sql = requireDb().sql;
  const rows = await sql.unsafe<Row>(`SELECT id, user_id AS "userId", status, provider_reference AS "providerReference", consented_at AS "consentedAt", reviewed_at AS "reviewedAt", created_at AS "createdAt", updated_at AS "updatedAt" FROM verification_requests WHERE provider_reference LIKE $1 ORDER BY created_at DESC LIMIT 1`, [`%:${externalReference}`]);
  const record = rows[0] ? asVerificationRequest(rows[0]) : undefined;
  if (!record) throw new Error("Unknown KYC provider reference");
  const persistence = getKycOutcomePersistence(outcome);
  await sql.unsafe(`UPDATE verification_requests SET status = $1, reviewed_at = $2, updated_at = NOW() WHERE id = $3`, [persistence.requestStatus, persistence.shouldSetReviewedAt ? new Date() : null, record.id]);
  await sql.unsafe(`UPDATE profiles SET identity_status = $1, updated_at = NOW() WHERE user_id = $2`, [persistence.profileStatus, record.userId]);
}

export async function submitRating(authorUserId: number, targetUserId: number, matchId: number, rating: number) {
  await requireDb().sql.unsafe(`INSERT INTO user_ratings (author_user_id, target_user_id, match_id, rating) VALUES ($1, $2, $3, $4) ON CONFLICT (author_user_id, match_id) DO UPDATE SET rating = EXCLUDED.rating`, [authorUserId, targetUserId, matchId, rating]);
}

export async function getRatingSummary(targetUserId: number) {
  const rows = await requireDb().sql.unsafe<Row>(`SELECT COUNT(*) AS count, AVG(rating) AS average FROM user_ratings WHERE target_user_id = $1`, [targetUserId]);
  const count = toNumber(rows[0]?.count ?? 0);
  const average = rows[0]?.average == null ? null : Number(rows[0].average);
  return { count, average: average == null ? null : Math.round(average * 10) / 10 };
}

export async function createReport(input: { reporterUserId: number; targetUserId: number; category: "scam" | "harassment" | "impersonation" | "inappropriate" | "other"; detail?: string }) {
  const priority = input.category === "scam" || input.category === "impersonation" ? "high" : input.category === "harassment" ? "medium" : "low";
  await requireDb().sql.unsafe(`INSERT INTO safety_reports (reporter_user_id, target_user_id, category, detail, priority) VALUES ($1, $2, $3, $4, $5)`, [input.reporterUserId, input.targetUserId, input.category, input.detail ?? null, priority]);
}

export async function blockUser(blockerUserId: number, blockedUserId: number) {
  await requireDb().sql.unsafe(`INSERT INTO blocks (blocker_user_id, blocked_user_id) VALUES ($1, $2) ON CONFLICT (blocker_user_id, blocked_user_id) DO NOTHING`, [blockerUserId, blockedUserId]);
}

export async function createDatePlan(input: { userId: number; matchId?: number; plannedAt: Date; venueArea: string; trustedContactName: string; trustedContactPhone: string }) {
  const rows = await requireDb().sql.unsafe<Row>(`INSERT INTO date_plans (user_id, match_id, planned_at, venue_area, trusted_contact_name, trusted_contact_phone) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, user_id AS "userId", match_id AS "matchId", planned_at AS "plannedAt", venue_area AS "venueArea", trusted_contact_name AS "trustedContactName", trusted_contact_phone AS "trustedContactPhone", status, created_at AS "createdAt", updated_at AS "updatedAt"`, [input.userId, input.matchId ?? null, input.plannedAt, input.venueArea, input.trustedContactName, input.trustedContactPhone]);
  return rows[0] ? asDatePlan(rows[0]) : undefined;
}

export async function listDatePlans(userId: number) {
  const rows = await requireDb().sql.unsafe<Row>(`SELECT id, user_id AS "userId", match_id AS "matchId", planned_at AS "plannedAt", venue_area AS "venueArea", trusted_contact_name AS "trustedContactName", trusted_contact_phone AS "trustedContactPhone", status, created_at AS "createdAt", updated_at AS "updatedAt" FROM date_plans WHERE user_id = $1 ORDER BY planned_at DESC`, [userId]);
  return rows.map(asDatePlan);
}

export async function updateDatePlanStatus(userId: number, id: number, status: "planned" | "checked_in" | "complete" | "cancelled") {
  const rows = await requireDb().sql.unsafe<Row>(`UPDATE date_plans SET status = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING id, user_id AS "userId", match_id AS "matchId", planned_at AS "plannedAt", venue_area AS "venueArea", trusted_contact_name AS "trustedContactName", trusted_contact_phone AS "trustedContactPhone", status, created_at AS "createdAt", updated_at AS "updatedAt"`, [status, id, userId]);
  return rows[0] ? asDatePlan(rows[0]) : undefined;
}

export async function listSafetyCases(limit: number) {
  const rows = await requireDb().sql.unsafe<Row>(`SELECT id, reporter_user_id AS "reporterUserId", target_user_id AS "targetUserId", category, detail, status, priority, reviewer_user_id AS "reviewerUserId", resolution_note AS "resolutionNote", created_at AS "createdAt", updated_at AS "updatedAt" FROM safety_reports ORDER BY priority DESC, created_at DESC LIMIT $1`, [limit]);
  return rows.map(asSafetyReport);
}

export async function updateSafetyCase(input: { id: number; reviewerUserId: number; status: "received" | "reviewing" | "resolved"; priority: "low" | "medium" | "high" | "urgent"; resolutionNote?: string }) {
  const rows = await requireDb().sql.unsafe<Row>(`UPDATE safety_reports SET reviewer_user_id = $1, status = $2, priority = $3, resolution_note = $4, updated_at = NOW() WHERE id = $5 RETURNING id, reporter_user_id AS "reporterUserId", target_user_id AS "targetUserId", category, detail, status, priority, reviewer_user_id AS "reviewerUserId", resolution_note AS "resolutionNote", created_at AS "createdAt", updated_at AS "updatedAt"`, [input.reviewerUserId, input.status, input.priority, input.resolutionNote ?? null, input.id]);
  return rows[0] ? asSafetyReport(rows[0]) : undefined;
}
