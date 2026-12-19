CREATE TABLE `outreach_leads` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`phone` text,
	`service_text` text NOT NULL,
	`city_text` text NOT NULL,
	`source` text,
	`status` text DEFAULT 'new' NOT NULL,
	`note` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `outreach_status_idx` ON `outreach_leads` (`status`);