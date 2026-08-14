import {
  boolean,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const profiles = mysqlTable(
  "profiles",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    displayName: varchar("displayName", { length: 80 }).notNull(),
    age: int("age"),
    gender: varchar("gender", { length: 48 }),
    memberRole: mysqlEnum("memberRole", ["chooser", "chosen"]),
    bio: varchar("bio", { length: 500 }),
    city: varchar("city", { length: 100 }),
    languages: json("languages").$type<string[]>(),
    interests: json("interests").$type<string[]>(),
    photoUrl: text("photoUrl"),
    identityStatus: mysqlEnum("identityStatus", ["unverified", "pending", "verified", "limited"])
      .default("unverified")
      .notNull(),
    consentSafetyScan: boolean("consentSafetyScan").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    uniqueIndex("profiles_user_unique").on(table.userId),
    index("profiles_member_role_idx").on(table.memberRole),
  ]
);

export const verificationRequests = mysqlTable(
  "verificationRequests",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    status: mysqlEnum("status", ["draft", "submitted", "approved", "rejected"])
      .default("draft")
      .notNull(),
    providerReference: varchar("providerReference", { length: 180 }),
    consentedAt: timestamp("consentedAt"),
    reviewedAt: timestamp("reviewedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [index("verification_user_idx").on(table.userId)]
);

export const swipes = mysqlTable(
  "swipes",
  {
    id: int("id").autoincrement().primaryKey(),
    actorUserId: int("actorUserId").notNull(),
    targetUserId: int("targetUserId").notNull(),
    decision: mysqlEnum("decision", ["like", "pass"]).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    uniqueIndex("swipes_actor_target_unique").on(table.actorUserId, table.targetUserId),
    index("swipes_target_decision_idx").on(table.targetUserId, table.decision),
  ]
);

export const matches = mysqlTable(
  "matches",
  {
    id: int("id").autoincrement().primaryKey(),
    firstUserId: int("firstUserId").notNull(),
    secondUserId: int("secondUserId").notNull(),
    status: mysqlEnum("status", ["active", "archived", "unmatched"]).default("active").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [
    uniqueIndex("matches_pair_unique").on(table.firstUserId, table.secondUserId),
    index("matches_first_user_idx").on(table.firstUserId),
    index("matches_second_user_idx").on(table.secondUserId),
  ]
);

export const chatMessages = mysqlTable(
  "chatMessages",
  {
    id: int("id").autoincrement().primaryKey(),
    matchId: int("matchId").notNull(),
    senderUserId: int("senderUserId").notNull(),
    body: varchar("body", { length: 2000 }).notNull(),
    safetyRisk: mysqlEnum("safetyRisk", ["low", "medium", "high", "unknown"])
      .default("unknown")
      .notNull(),
    safetyFlags: json("safetyFlags").$type<string[]>(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [index("messages_match_created_idx").on(table.matchId, table.createdAt)]
);

export const userRatings = mysqlTable(
  "userRatings",
  {
    id: int("id").autoincrement().primaryKey(),
    authorUserId: int("authorUserId").notNull(),
    targetUserId: int("targetUserId").notNull(),
    matchId: int("matchId").notNull(),
    rating: int("rating").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [
    uniqueIndex("ratings_author_match_unique").on(table.authorUserId, table.matchId),
    index("ratings_target_idx").on(table.targetUserId),
  ]
);

export const safetyReports = mysqlTable(
  "safetyReports",
  {
    id: int("id").autoincrement().primaryKey(),
    reporterUserId: int("reporterUserId").notNull(),
    targetUserId: int("targetUserId").notNull(),
    category: mysqlEnum("category", ["scam", "harassment", "impersonation", "inappropriate", "other"])
      .notNull(),
    detail: varchar("detail", { length: 1000 }),
    status: mysqlEnum("status", ["received", "reviewing", "resolved"])
      .default("received")
      .notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [index("reports_target_status_idx").on(table.targetUserId, table.status)]
);

export const blocks = mysqlTable(
  "blocks",
  {
    id: int("id").autoincrement().primaryKey(),
    blockerUserId: int("blockerUserId").notNull(),
    blockedUserId: int("blockedUserId").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [uniqueIndex("blocks_pair_unique").on(table.blockerUserId, table.blockedUserId)]
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;
