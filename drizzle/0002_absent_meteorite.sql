CREATE TABLE `datePlans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`matchId` int,
	`plannedAt` timestamp NOT NULL,
	`venueArea` varchar(160) NOT NULL,
	`trustedContactName` varchar(100) NOT NULL,
	`trustedContactPhone` varchar(32) NOT NULL,
	`status` enum('planned','checked_in','complete','cancelled') NOT NULL DEFAULT 'planned',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `datePlans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `profiles` ADD `relationshipIntent` enum('long_term','dating','friendship','undecided');--> statement-breakpoint
ALTER TABLE `profiles` ADD `privacyDiscoverable` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `profiles` ADD `onboardingCompletedAt` timestamp;--> statement-breakpoint
ALTER TABLE `profiles` ADD `safetyConsentAt` timestamp;--> statement-breakpoint
ALTER TABLE `safetyReports` ADD `priority` enum('low','medium','high','urgent') DEFAULT 'medium' NOT NULL;--> statement-breakpoint
ALTER TABLE `safetyReports` ADD `reviewerUserId` int;--> statement-breakpoint
ALTER TABLE `safetyReports` ADD `resolutionNote` varchar(1000);--> statement-breakpoint
ALTER TABLE `safetyReports` ADD `updatedAt` timestamp DEFAULT (now()) NOT NULL ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
CREATE INDEX `date_plans_user_status_idx` ON `datePlans` (`userId`,`status`);--> statement-breakpoint
CREATE INDEX `messages_sender_created_idx` ON `chatMessages` (`senderUserId`,`createdAt`);