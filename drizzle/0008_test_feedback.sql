CREATE TABLE `test_feedback` (
	`id` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL,
	`nickname` text,
	`ease` integer NOT NULL,
	`hardest` text,
	`unclear` text,
	`would_use` text NOT NULL,
	`would_use_why` text,
	`trust` text,
	`missing` text,
	`pay_range` text,
	`nps` integer NOT NULL,
	`device` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
