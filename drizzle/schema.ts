export type UserRole = "user" | "admin";
export type MemberRole = "chooser" | "chosen";
export type RelationshipIntent = "long_term" | "dating" | "friendship" | "undecided";
export type IdentityStatus = "unverified" | "pending" | "verified" | "limited";
export type MatchStatus = "active" | "archived" | "unmatched";
export type SafetyRisk = "low" | "medium" | "high" | "unknown";

export type User = {
  id: number;
  /** Netlify Identity user ID; retained under this field name for router compatibility. */
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
};

export type InsertUser = {
  openId: string;
  name?: string | null;
  email?: string | null;
  loginMethod?: string | null;
  role?: UserRole;
  lastSignedIn?: Date;
};

export type Profile = {
  id: number;
  userId: number;
  displayName: string;
  age: number | null;
  gender: string | null;
  memberRole: MemberRole | null;
  relationshipIntent: RelationshipIntent | null;
  bio: string | null;
  city: string | null;
  languages: string[] | null;
  interests: string[] | null;
  photoUrl: string | null;
  identityStatus: IdentityStatus;
  consentSafetyScan: boolean;
  privacyDiscoverable: boolean;
  onboardingCompletedAt: Date | null;
  safetyConsentAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type InsertProfile = {
  userId: number;
  displayName: string;
  age?: number | null;
  gender?: string | null;
  memberRole?: MemberRole | null;
  relationshipIntent?: RelationshipIntent | null;
  bio?: string | null;
  city?: string | null;
  languages?: string[] | null;
  interests?: string[] | null;
  photoUrl?: string | null;
  identityStatus?: IdentityStatus;
  consentSafetyScan?: boolean;
  privacyDiscoverable?: boolean;
  onboardingCompletedAt?: Date | null;
  safetyConsentAt?: Date | null;
};

export type Match = {
  id: number;
  firstUserId: number;
  secondUserId: number;
  status: MatchStatus;
  createdAt: Date;
};

export type ChatMessage = {
  id: number;
  matchId: number;
  senderUserId: number;
  body: string;
  safetyRisk: SafetyRisk;
  safetyFlags: string[] | null;
  createdAt: Date;
};

export type VerificationRequest = {
  id: number;
  userId: number;
  status: "draft" | "submitted" | "approved" | "rejected";
  providerReference: string | null;
  consentedAt: Date | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type SafetyReport = {
  id: number;
  reporterUserId: number;
  targetUserId: number;
  category: "scam" | "harassment" | "impersonation" | "inappropriate" | "other";
  detail: string | null;
  status: "received" | "reviewing" | "resolved";
  priority: "low" | "medium" | "high" | "urgent";
  reviewerUserId: number | null;
  resolutionNote: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type DatePlan = {
  id: number;
  userId: number;
  matchId: number | null;
  plannedAt: Date;
  venueArea: string;
  trustedContactName: string;
  trustedContactPhone: string;
  status: "planned" | "checked_in" | "complete" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
};
