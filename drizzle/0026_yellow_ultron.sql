CREATE TABLE `source_visits` (
	`source` varchar(32) NOT NULL,
	`day` varchar(10) NOT NULL,
	`visits` int NOT NULL DEFAULT 0,
	CONSTRAINT `source_visits_source_day_pk` PRIMARY KEY(`source`,`day`)
);
--> statement-breakpoint
ALTER TABLE `orders` ADD `source` varchar(32);