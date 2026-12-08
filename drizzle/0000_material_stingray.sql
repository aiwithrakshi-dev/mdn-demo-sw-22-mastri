CREATE TABLE `auditLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int,
	`userId` int,
	`action` varchar(80) NOT NULL,
	`entityType` varchar(64) NOT NULL,
	`entityId` varchar(64),
	`meta` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLog_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `brands` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`country` varchar(64) NOT NULL DEFAULT 'India (Fictional Demo)',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `brands_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`slug` varchar(80) NOT NULL,
	`city` varchar(80) NOT NULL,
	`productTypes` json NOT NULL,
	`planName` varchar(80) NOT NULL DEFAULT 'Demo plan, no billing',
	`quotas` json NOT NULL,
	`settings` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`),
	CONSTRAINT `companies_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`name` varchar(120) NOT NULL,
	`phoneEnc` text NOT NULL,
	`addressEnc` text NOT NULL,
	`area` varchar(80) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `errorCodes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`manualId` int NOT NULL,
	`modelFamily` varchar(80) NOT NULL,
	`code` varchar(32) NOT NULL,
	`meaning` text NOT NULL,
	`manualPage` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `errorCodes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `faultTrees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`modelFamily` varchar(80) NOT NULL,
	`productType` varchar(40) NOT NULL,
	`symptomOrCode` varchar(120) NOT NULL,
	`title` varchar(200) NOT NULL,
	`currentVersionId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `faultTrees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fixStats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`modelFamily` varchar(80) NOT NULL,
	`symptomOrCode` varchar(120) NOT NULL,
	`fixNodeId` varchar(64) NOT NULL,
	`fixLabel` varchar(200) NOT NULL,
	`attempts` int NOT NULL DEFAULT 0,
	`resolved` int NOT NULL DEFAULT 0,
	`revisits` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fixStats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `helpRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`jobId` int NOT NULL,
	`askedById` int NOT NULL,
	`urgent` boolean NOT NULL DEFAULT false,
	`question` text NOT NULL,
	`context` json NOT NULL,
	`status` enum('open','answered','resolved') NOT NULL DEFAULT 'open',
	`seniorId` int,
	`answer` text,
	`annotations` json,
	`answeredAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `helpRequests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`email` varchar(255) NOT NULL,
	`role` enum('company_admin','dispatcher','senior_tech','technician') NOT NULL,
	`tokenHash` varchar(128) NOT NULL,
	`invitedBy` int NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invites_id` PRIMARY KEY(`id`),
	CONSTRAINT `invites_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`customerId` int NOT NULL,
	`productType` varchar(40) NOT NULL,
	`modelId` int,
	`serial` varchar(80),
	`complaintText` text NOT NULL,
	`complaintLanguage` varchar(16) NOT NULL DEFAULT 'en',
	`errorCode` varchar(32),
	`technicianId` int,
	`scheduledAt` timestamp NOT NULL,
	`status` enum('assigned','on_the_way','on_site','diagnosing','fixing','testing','done','needs_senior','parts_needed','revisit','cancelled') NOT NULL DEFAULT 'assigned',
	`outcome` enum('fixed_first_time','fixed_after_revisit','not_fixed','replaced_unit'),
	`safetyGateCompletedAt` timestamp,
	`activeTreeId` int,
	`activeTreeVersionId` int,
	`revisitOf` int,
	`timeOnSiteMin` int NOT NULL DEFAULT 0,
	`chargesNote` varchar(255),
	`closedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `manualChunks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`manualId` int NOT NULL,
	`sectionHeading` varchar(160) NOT NULL,
	`page` int NOT NULL,
	`text` text NOT NULL,
	`kind` enum('text','table','warning') NOT NULL DEFAULT 'text',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `manualChunks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `manuals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`modelFamily` varchar(80) NOT NULL,
	`productType` varchar(40) NOT NULL,
	`filePath` varchar(255) NOT NULL,
	`pages` int NOT NULL DEFAULT 12,
	`language` varchar(16) NOT NULL DEFAULT 'en',
	`rightsConfirmedBy` int NOT NULL,
	`rightsNote` varchar(255) NOT NULL,
	`status` enum('ingesting','review','ready','failed') NOT NULL DEFAULT 'ready',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `manuals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `models` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`brandId` int NOT NULL,
	`family` varchar(80) NOT NULL,
	`productType` enum('split_ac','window_ac','refrigerator','washing_machine','ro_purifier','solar_inverter','ev_charger') NOT NULL,
	`modelNo` varchar(80) NOT NULL,
	`platePatterns` json NOT NULL,
	`specs` json NOT NULL,
	`imagePath` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `models_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`partNo` varchar(64) NOT NULL,
	`name` varchar(160) NOT NULL,
	`category` varchar(64) NOT NULL,
	`compatibleFamilies` json NOT NULL,
	`priceInr` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `partsUsed` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`jobId` int NOT NULL,
	`partId` int NOT NULL,
	`vanId` int,
	`quantity` int NOT NULL DEFAULT 1,
	`serial` varchar(80),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `partsUsed_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `passwordResets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tokenHash` varchar(128) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `passwordResets_id` PRIMARY KEY(`id`),
	CONSTRAINT `passwordResets_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`jobId` int NOT NULL,
	`pdfPath` varchar(255),
	`signatureData` text,
	`customerName` varchar(120),
	`shareTokenHash` varchar(128) NOT NULL,
	`shareToken` varchar(128) NOT NULL,
	`sentVia` varchar(32) NOT NULL DEFAULT 'whatsapp_simulated',
	`warrantyPackPath` varchar(255),
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `reports_shareTokenHash_unique` UNIQUE(`shareTokenHash`)
);
--> statement-breakpoint
CREATE TABLE `safetyGates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int,
	`productType` varchar(40) NOT NULL,
	`title` varchar(160) NOT NULL,
	`steps` json NOT NULL,
	`requiredCertification` varchar(80),
	`isGlobal` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `safetyGates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `safetyWarnings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`manualId` int NOT NULL,
	`productType` varchar(40) NOT NULL,
	`manualPage` int NOT NULL,
	`severity` enum('danger','warning','caution') NOT NULL DEFAULT 'warning',
	`text` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `safetyWarnings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tokenHash` varchar(128) NOT NULL,
	`deviceType` enum('phone','console') NOT NULL DEFAULT 'console',
	`stepUpUntil` timestamp,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessions_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `specValues` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`manualId` int NOT NULL,
	`modelFamily` varchar(80) NOT NULL,
	`name` varchar(140) NOT NULL,
	`valueText` varchar(80) NOT NULL,
	`minVal` double,
	`maxVal` double,
	`unit` varchar(32) NOT NULL,
	`conditions` varchar(160),
	`manualPage` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `specValues_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stepsTaken` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`jobId` int NOT NULL,
	`treeVersionId` int NOT NULL,
	`nodeId` varchar(64) NOT NULL,
	`nodeType` varchar(32) NOT NULL,
	`instruction` text NOT NULL,
	`answer` varchar(160),
	`readingValue` double,
	`unit` varchar(32),
	`expectedRange` varchar(80),
	`manualPage` int,
	`inRange` boolean,
	`photoPath` varchar(255),
	`offlineCreated` boolean NOT NULL DEFAULT false,
	`idempotencyKey` varchar(128),
	`at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stepsTaken_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `syncLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`userId` int NOT NULL,
	`deviceId` varchar(80) NOT NULL,
	`op` varchar(64) NOT NULL,
	`entity` varchar(64) NOT NULL,
	`idempotencyKey` varchar(128) NOT NULL,
	`status` enum('applied','conflict','duplicate') NOT NULL,
	`conflictDetail` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `syncLog_id` PRIMARY KEY(`id`),
	CONSTRAINT `syncLog_idempotencyKey_unique` UNIQUE(`idempotencyKey`)
);
--> statement-breakpoint
CREATE TABLE `treeSuggestions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`treeId` int NOT NULL,
	`nodeId` varchar(64) NOT NULL,
	`reason` text NOT NULL,
	`evidence` text NOT NULL,
	`status` enum('open','applied','dismissed') NOT NULL DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `treeSuggestions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `treeVersions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`treeId` int NOT NULL,
	`version` int NOT NULL,
	`nodes` json NOT NULL,
	`authorId` int NOT NULL,
	`approverId` int,
	`status` enum('draft','in_review','published') NOT NULL DEFAULT 'draft',
	`changeNote` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `treeVersions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int,
	`name` varchar(120) NOT NULL,
	`email` varchar(255) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`role` enum('platform_admin','company_admin','dispatcher','senior_tech','technician') NOT NULL,
	`pinHash` varchar(255),
	`language` enum('en','kn','hi') NOT NULL DEFAULT 'en',
	`certifications` json NOT NULL,
	`vanId` int,
	`failedLogins` int NOT NULL DEFAULT 0,
	`lockedUntil` timestamp,
	`lastSignedIn` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `vanStock` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`vanId` int NOT NULL,
	`partId` int NOT NULL,
	`quantity` int NOT NULL DEFAULT 0,
	`reorderLevel` int NOT NULL DEFAULT 2,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vanStock_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`name` varchar(80) NOT NULL,
	`plateNo` varchar(32) NOT NULL,
	`technicianId` int,
	`area` varchar(80) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `videos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(80) NOT NULL,
	`title` varchar(160) NOT NULL,
	`chapterNumber` varchar(16),
	`durationSec` int NOT NULL,
	`mp4Path` varchar(255) NOT NULL,
	`mp4720Path` varchar(255),
	`webmPath` varchar(255),
	`posterPath` varchar(255) NOT NULL,
	`captionsPath` varchar(255),
	`chaptersPath` varchar(255),
	`transcript` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `videos_id` PRIMARY KEY(`id`),
	CONSTRAINT `videos_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE INDEX `audit_company_idx` ON `auditLog` (`companyId`);--> statement-breakpoint
CREATE INDEX `brands_company_idx` ON `brands` (`companyId`);--> statement-breakpoint
CREATE INDEX `cust_company_idx` ON `customers` (`companyId`);--> statement-breakpoint
CREATE INDEX `ec_company_idx` ON `errorCodes` (`companyId`);--> statement-breakpoint
CREATE INDEX `ec_code_idx` ON `errorCodes` (`code`);--> statement-breakpoint
CREATE INDEX `ft_company_idx` ON `faultTrees` (`companyId`);--> statement-breakpoint
CREATE INDEX `fs_company_idx` ON `fixStats` (`companyId`);--> statement-breakpoint
CREATE INDEX `hr_company_idx` ON `helpRequests` (`companyId`);--> statement-breakpoint
CREATE INDEX `hr_job_idx` ON `helpRequests` (`jobId`);--> statement-breakpoint
CREATE INDEX `invites_company_idx` ON `invites` (`companyId`);--> statement-breakpoint
CREATE INDEX `jobs_company_idx` ON `jobs` (`companyId`);--> statement-breakpoint
CREATE INDEX `jobs_tech_idx` ON `jobs` (`technicianId`);--> statement-breakpoint
CREATE INDEX `chunks_manual_idx` ON `manualChunks` (`manualId`);--> statement-breakpoint
CREATE INDEX `chunks_company_idx` ON `manualChunks` (`companyId`);--> statement-breakpoint
CREATE INDEX `manuals_company_idx` ON `manuals` (`companyId`);--> statement-breakpoint
CREATE INDEX `models_company_idx` ON `models` (`companyId`);--> statement-breakpoint
CREATE INDEX `models_no_idx` ON `models` (`modelNo`);--> statement-breakpoint
CREATE INDEX `parts_company_idx` ON `parts` (`companyId`);--> statement-breakpoint
CREATE INDEX `pu_job_idx` ON `partsUsed` (`jobId`);--> statement-breakpoint
CREATE INDEX `pu_company_idx` ON `partsUsed` (`companyId`);--> statement-breakpoint
CREATE INDEX `rep_company_idx` ON `reports` (`companyId`);--> statement-breakpoint
CREATE INDEX `rep_job_idx` ON `reports` (`jobId`);--> statement-breakpoint
CREATE INDEX `sg_product_idx` ON `safetyGates` (`productType`);--> statement-breakpoint
CREATE INDEX `warn_company_idx` ON `safetyWarnings` (`companyId`);--> statement-breakpoint
CREATE INDEX `sessions_user_idx` ON `sessions` (`userId`);--> statement-breakpoint
CREATE INDEX `spec_company_idx` ON `specValues` (`companyId`);--> statement-breakpoint
CREATE INDEX `st_job_idx` ON `stepsTaken` (`jobId`);--> statement-breakpoint
CREATE INDEX `st_company_idx` ON `stepsTaken` (`companyId`);--> statement-breakpoint
CREATE INDEX `sync_company_idx` ON `syncLog` (`companyId`);--> statement-breakpoint
CREATE INDEX `ts_company_idx` ON `treeSuggestions` (`companyId`);--> statement-breakpoint
CREATE INDEX `tv_tree_idx` ON `treeVersions` (`treeId`);--> statement-breakpoint
CREATE INDEX `tv_company_idx` ON `treeVersions` (`companyId`);--> statement-breakpoint
CREATE INDEX `users_company_idx` ON `users` (`companyId`);--> statement-breakpoint
CREATE INDEX `vs_van_idx` ON `vanStock` (`vanId`);--> statement-breakpoint
CREATE INDEX `vs_company_idx` ON `vanStock` (`companyId`);--> statement-breakpoint
CREATE INDEX `vans_company_idx` ON `vans` (`companyId`);