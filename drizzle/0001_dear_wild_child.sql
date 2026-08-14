CREATE TABLE `blocks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`blockerUserId` int NOT NULL,
	`blockedUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `blocks_id` PRIMARY KEY(`id`),
	CONSTRAINT `blocks_pair_unique` UNIQUE(`blockerUserId`,`blockedUserId`)
);
--> statement-breakpoint
CREATE TABLE `chatMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`matchId` int NOT NULL,
	`senderUserId` int NOT NULL,
	`body` varchar(2000) NOT NULL,
	`safetyRisk` enum('low','medium','high','unknown') NOT NULL DEFAULT 'unknown',
	`safetyFlags` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chatMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `matches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`firstUserId` int NOT NULL,
	`secondUserId` int NOT NULL,
	`status` enum('active','archived','unmatched') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `matches_id` PRIMARY KEY(`id`),
	CONSTRAINT `matches_pair_unique` UNIQUE(`firstUserId`,`secondUserId`)
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`displayName` varchar(80) NOT NULL,
	`age` int,
	`gender` varchar(48),
	`memberRole` enum('chooser','chosen'),
	`bio` varchar(500),
	`city` varchar(100),
	`languages` json,
	`interests` json,
	`photoUrl` text,
	`identityStatus` enum('unverified','pending','verified','limited') NOT NULL DEFAULT 'unverified',
	`consentSafetyScan` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `profiles_user_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `safetyReports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reporterUserId` int NOT NULL,
	`targetUserId` int NOT NULL,
	`category` enum('scam','harassment','impersonation','inappropriate','other') NOT NULL,
	`detail` varchar(1000),
	`status` enum('received','reviewing','resolved') NOT NULL DEFAULT 'received',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `safetyReports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `swipes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actorUserId` int NOT NULL,
	`targetUserId` int NOT NULL,
	`decision` enum('like','pass') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `swipes_id` PRIMARY KEY(`id`),
	CONSTRAINT `swipes_actor_target_unique` UNIQUE(`actorUserId`,`targetUserId`)
);
--> statement-breakpoint
CREATE TABLE `userRatings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`authorUserId` int NOT NULL,
	`targetUserId` int NOT NULL,
	`matchId` int NOT NULL,
	`rating` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userRatings_id` PRIMARY KEY(`id`),
	CONSTRAINT `ratings_author_match_unique` UNIQUE(`authorUserId`,`matchId`)
);
--> statement-breakpoint
CREATE TABLE `verificationRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('draft','submitted','approved','rejected') NOT NULL DEFAULT 'draft',
	`providerReference` varchar(180),
	`consentedAt` timestamp,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `verificationRequests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `messages_match_created_idx` ON `chatMessages` (`matchId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `matches_first_user_idx` ON `matches` (`firstUserId`);--> statement-breakpoint
CREATE INDEX `matches_second_user_idx` ON `matches` (`secondUserId`);--> statement-breakpoint
CREATE INDEX `profiles_member_role_idx` ON `profiles` (`memberRole`);--> statement-breakpoint
CREATE INDEX `reports_target_status_idx` ON `safetyReports` (`targetUserId`,`status`);--> statement-breakpoint
CREATE INDEX `swipes_target_decision_idx` ON `swipes` (`targetUserId`,`decision`);--> statement-breakpoint
CREATE INDEX `ratings_target_idx` ON `userRatings` (`targetUserId`);--> statement-breakpoint
CREATE INDEX `verification_user_idx` ON `verificationRequests` (`userId`);