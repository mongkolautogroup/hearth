import { and, desc, eq, gte, inArray, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  blocks,
  chatMessages,
  datePlans,
  InsertProfile,
  InsertUser,
  matches,
  profiles,
  safetyReports,
  swipes,
  userRatings,
  users,
  verificationRequests,
} from "../drizzle/schema";
import { ENV } from "./_core/env";
import { canAccessMatch, rankRoleBasedSuggestions } from "./matchingPolicy";
import type { SafetyAssessment } from "./safety";
import type { KycOutcome } from "./kyc/types";
import { syncHearthProfileToTeable } from "./integrations/teable";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  return db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await requireDb();
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  values.lastSignedIn = user.lastSignedIn ?? new Date();
  updateSet.lastSignedIn = values.lastSignedIn;
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function ensureProfile(userId: number, displayName?: string) {
  const db = await requireDb();
  const existing = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  if (existing[0]) return existing[0];
  await db.insert(profiles).values({ userId, displayName: (displayName || "สมาชิกใหม่").slice(0, 80) });
  const created = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return created[0];
}

export async function getProfileByUserId(userId: number) {
  const db = await requireDb();
  const result = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return result[0];
}

export async function updateProfile(userId: number, data: Omit<Partial<InsertProfile>, "id" | "userId">) {
  const db = await requireDb();
  await ensureProfile(userId);
  await db.update(profiles).set(data).where(eq(profiles.userId, userId));
  const profile = await getProfileByUserId(userId);
  if (profile?.onboardingCompletedAt) await syncHearthProfileToTeable(profile);
  return profile;
}

export async function getOnboardingState(userId: number) {
  const profile = await ensureProfile(userId);
  return { completed: Boolean(profile.onboardingCompletedAt), profile };
}

export async function completeOnboarding(userId: number, input: Pick<InsertProfile, "displayName" | "age" | "gender" | "memberRole" | "relationshipIntent" | "city" | "languages" | "interests" | "consentSafetyScan" | "privacyDiscoverable">) {
  const db = await requireDb();
  await ensureProfile(userId, input.displayName);
  const now = new Date();
  await db.update(profiles).set({
    ...input,
    onboardingCompletedAt: now,
    safetyConsentAt: input.consentSafetyScan ? now : null,
  }).where(eq(profiles.userId, userId));
  const state = await getOnboardingState(userId);
  await syncHearthProfileToTeable(state.profile);
  return state;
}

export async function hasCompletedOnboarding(userId: number) {
  const profile = await getProfileByUserId(userId);
  return Boolean(profile?.onboardingCompletedAt);
}

export async function listRoleBasedSuggestions(userId: number, limit: number) {
  const db = await requireDb();
  const mine = await getProfileByUserId(userId);
  if (!mine?.memberRole || !mine.onboardingCompletedAt) return [];
  const candidates = await db.select().from(profiles).where(eq(profiles.identityStatus, "verified"));
  return rankRoleBasedSuggestions(mine, candidates.filter(candidate => candidate.privacyDiscoverable), userId, limit);
}

export async function recordSwipe(actorUserId: number, targetUserId: number, decision: "like" | "pass") {
  const db = await requireDb();
  await db.insert(swipes).values({ actorUserId, targetUserId, decision }).onDuplicateKeyUpdate({ set: { decision, updatedAt: new Date() } });
  if (decision !== "like") return { matched: false as const, match: undefined };
  const reciprocal = await db.select().from(swipes).where(and(eq(swipes.actorUserId, targetUserId), eq(swipes.targetUserId, actorUserId), eq(swipes.decision, "like"))).limit(1);
  if (!reciprocal[0]) return { matched: false as const, match: undefined };
  const [firstUserId, secondUserId] = [actorUserId, targetUserId].sort((a, b) => a - b);
  await db.insert(matches).values({ firstUserId, secondUserId }).onDuplicateKeyUpdate({ set: { status: "active" } });
  const created = await db.select().from(matches).where(and(eq(matches.firstUserId, firstUserId), eq(matches.secondUserId, secondUserId))).limit(1);
  return { matched: true as const, match: created[0] };
}

export async function listMatchesForUser(userId: number) {
  const db = await requireDb();
  const rows = await db.select().from(matches).where(and(or(eq(matches.firstUserId, userId), eq(matches.secondUserId, userId)), eq(matches.status, "active"))).orderBy(desc(matches.createdAt));
  if (!rows.length) return [];
  const peerIds = rows.map(row => row.firstUserId === userId ? row.secondUserId : row.firstUserId);
  const peerProfiles = await db.select().from(profiles).where(inArray(profiles.userId, peerIds));
  const profileByUser = new Map(peerProfiles.map(profile => [profile.userId, profile]));
  return rows.map(match => ({ ...match, peer: profileByUser.get(match.firstUserId === userId ? match.secondUserId : match.firstUserId) ?? null }));
}

export async function isMatchParticipant(matchId: number, userId: number) {
  const db = await requireDb();
  const match = await db.select().from(matches).where(eq(matches.id, matchId)).limit(1);
  return canAccessMatch(match[0], userId);
}

export async function isMatchBlocked(matchId: number, userId: number) {
  const db = await requireDb();
  const match = await db.select().from(matches).where(eq(matches.id, matchId)).limit(1);
  if (!canAccessMatch(match[0], userId) || !match[0]) return false;
  const peerUserId = match[0].firstUserId === userId ? match[0].secondUserId : match[0].firstUserId;
  const result = await db.select().from(blocks).where(or(and(eq(blocks.blockerUserId, userId), eq(blocks.blockedUserId, peerUserId)), and(eq(blocks.blockerUserId, peerUserId), eq(blocks.blockedUserId, userId)))).limit(1);
  return Boolean(result[0]);
}

export async function listMessages(matchId: number) {
  const db = await requireDb();
  return db.select().from(chatMessages).where(eq(chatMessages.matchId, matchId)).orderBy(chatMessages.createdAt).limit(100);
}

export async function createMessage(matchId: number, senderUserId: number, body: string, safety: SafetyAssessment) {
  const db = await requireDb();
  await db.insert(chatMessages).values({ matchId, senderUserId, body, safetyRisk: safety.risk, safetyFlags: safety.flags });
  const result = await db.select().from(chatMessages).where(eq(chatMessages.matchId, matchId)).orderBy(desc(chatMessages.createdAt)).limit(1);
  return result[0];
}

export async function countRecentMessages(userId: number, since: Date) {
  const db = await requireDb();
  const rows = await db.select({ id: chatMessages.id }).from(chatMessages).where(and(eq(chatMessages.senderUserId, userId), gte(chatMessages.createdAt, since))).limit(12);
  return rows.length;
}

export async function submitVerificationRequest(userId: number) {
  const db = await requireDb();
  await ensureProfile(userId);
  await db.insert(verificationRequests).values({ userId, status: "submitted", consentedAt: new Date() });
  await db.update(profiles).set({ identityStatus: "pending" }).where(eq(profiles.userId, userId));
}

export async function recordExternalVerificationSession(input: { userId: number; providerId: string; externalReference: string }) {
  const db = await requireDb();
  await ensureProfile(input.userId);
  await db.insert(verificationRequests).values({ userId: input.userId, status: "submitted", providerReference: `${input.providerId}:${input.externalReference}`, consentedAt: new Date() });
  await db.update(profiles).set({ identityStatus: "pending" }).where(eq(profiles.userId, input.userId));
}

export async function getLatestVerificationRequest(userId: number) {
  const db = await requireDb();
  const result = await db.select().from(verificationRequests).where(eq(verificationRequests.userId, userId)).orderBy(desc(verificationRequests.createdAt)).limit(1);
  return result[0];
}

export function getKycOutcomePersistence(outcome: KycOutcome) {
  return {
    requestStatus: (outcome === "approved" ? "approved" : outcome === "rejected" ? "rejected" : "submitted") as "submitted" | "approved" | "rejected",
    profileStatus: (outcome === "approved" ? "verified" : outcome === "rejected" ? "limited" : "pending") as "pending" | "verified" | "limited",
    shouldSetReviewedAt: outcome !== "pending",
  };
}

export async function applyExternalVerificationOutcome(externalReference: string, outcome: KycOutcome) {
  const db = await requireDb();
  const records = await db.select().from(verificationRequests).orderBy(desc(verificationRequests.createdAt));
  const record = records.find(item => item.providerReference?.endsWith(`:${externalReference}`));
  if (!record) throw new Error("Unknown KYC provider reference");
  const persistence = getKycOutcomePersistence(outcome);
  await db.update(verificationRequests).set({ status: persistence.requestStatus, reviewedAt: persistence.shouldSetReviewedAt ? new Date() : null }).where(eq(verificationRequests.id, record.id));
  await db.update(profiles).set({ identityStatus: persistence.profileStatus }).where(eq(profiles.userId, record.userId));
}

export async function submitRating(authorUserId: number, targetUserId: number, matchId: number, rating: number) {
  const db = await requireDb();
  await db.insert(userRatings).values({ authorUserId, targetUserId, matchId, rating }).onDuplicateKeyUpdate({ set: { rating } });
}

export async function getRatingSummary(targetUserId: number) {
  const db = await requireDb();
  const rows = await db.select().from(userRatings).where(eq(userRatings.targetUserId, targetUserId));
  const count = rows.length;
  const average = count ? rows.reduce((sum, row) => sum + row.rating, 0) / count : null;
  return { count, average: average ? Math.round(average * 10) / 10 : null };
}

export async function createReport(input: { reporterUserId: number; targetUserId: number; category: "scam" | "harassment" | "impersonation" | "inappropriate" | "other"; detail?: string }) {
  const db = await requireDb();
  const priority: "low" | "medium" | "high" = input.category === "scam" || input.category === "impersonation" ? "high" : input.category === "harassment" ? "medium" : "low";
  await db.insert(safetyReports).values({ ...input, priority });
}

export async function blockUser(blockerUserId: number, blockedUserId: number) {
  const db = await requireDb();
  await db.insert(blocks).values({ blockerUserId, blockedUserId }).onDuplicateKeyUpdate({ set: {} });
}

export async function createDatePlan(input: { userId: number; matchId?: number; plannedAt: Date; venueArea: string; trustedContactName: string; trustedContactPhone: string }) {
  const db = await requireDb();
  await db.insert(datePlans).values(input);
  const created = await db.select().from(datePlans).where(eq(datePlans.userId, input.userId)).orderBy(desc(datePlans.createdAt)).limit(1);
  return created[0];
}

export async function listDatePlans(userId: number) {
  const db = await requireDb();
  return db.select().from(datePlans).where(eq(datePlans.userId, userId)).orderBy(desc(datePlans.plannedAt));
}

export async function updateDatePlanStatus(userId: number, id: number, status: "planned" | "checked_in" | "complete" | "cancelled") {
  const db = await requireDb();
  await db.update(datePlans).set({ status }).where(and(eq(datePlans.id, id), eq(datePlans.userId, userId)));
  const updated = await db.select().from(datePlans).where(and(eq(datePlans.id, id), eq(datePlans.userId, userId))).limit(1);
  return updated[0];
}

export async function listSafetyCases(limit: number) {
  const db = await requireDb();
  return db.select().from(safetyReports).orderBy(desc(safetyReports.priority), desc(safetyReports.createdAt)).limit(limit);
}

export async function updateSafetyCase(input: { id: number; reviewerUserId: number; status: "received" | "reviewing" | "resolved"; priority: "low" | "medium" | "high" | "urgent"; resolutionNote?: string }) {
  const db = await requireDb();
  await db.update(safetyReports).set({ reviewerUserId: input.reviewerUserId, status: input.status, priority: input.priority, resolutionNote: input.resolutionNote }).where(eq(safetyReports.id, input.id));
  const result = await db.select().from(safetyReports).where(eq(safetyReports.id, input.id)).limit(1);
  return result[0];
}
