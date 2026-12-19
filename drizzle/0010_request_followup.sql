ALTER TABLE `requests` ADD `stale_notified_at` integer;--> statement-breakpoint
ALTER TABLE `requests` ADD `followup_done_at` integer;--> statement-breakpoint
ALTER TABLE `requests` ADD `followup_note` text;