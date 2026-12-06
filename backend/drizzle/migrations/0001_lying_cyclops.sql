CREATE TABLE IF NOT EXISTS "revision_notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject" varchar(80) NOT NULL,
	"class_name" varchar(20) NOT NULL,
	"title" varchar(150) NOT NULL,
	"type" varchar(50) NOT NULL,
	"pages" integer DEFAULT 1 NOT NULL,
	"file_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "student_queries" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_name" varchar(100) NOT NULL,
	"roll_no" varchar(20) DEFAULT 'N/A',
	"class_name" varchar(20) DEFAULT '10th',
	"subject" varchar(80) NOT NULL,
	"question" text NOT NULL,
	"status" varchar(20) DEFAULT 'PENDING' NOT NULL,
	"reply" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "test_papers" (
	"id" serial PRIMARY KEY NOT NULL,
	"test_title" varchar(150) NOT NULL,
	"test_type" varchar(10) NOT NULL,
	"class_name" varchar(20) NOT NULL,
	"subject" varchar(80) NOT NULL,
	"total_marks" numeric(5, 2) NOT NULL,
	"duration_minutes" integer DEFAULT 60 NOT NULL,
	"scheduled_date" date NOT NULL,
	"status" varchar(20) DEFAULT 'UPCOMING' NOT NULL,
	"file_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "timetables" (
	"id" serial PRIMARY KEY NOT NULL,
	"schedule" jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "students" DROP CONSTRAINT "students_roll_no_unique";--> statement-breakpoint
ALTER TABLE "attendance" ADD COLUMN "slot" varchar(50);--> statement-breakpoint
ALTER TABLE "attendance" ADD COLUMN "topic_covered" text;--> statement-breakpoint
ALTER TABLE "expenses" ADD COLUMN "payment_mode" varchar(20);--> statement-breakpoint
ALTER TABLE "expenses" ADD COLUMN "vendor_name" varchar(150);--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "email" varchar(150);--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "pincode" varchar(10);--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "photo_url" text;--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "previous_marks" varchar(20);--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "date_of_admission" date;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "email" varchar(150);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "photo_url" text;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "revision_notes_subject_class_idx" ON "revision_notes" ("subject","class_name");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "student_queries_status_idx" ON "student_queries" ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "test_papers_class_subject_idx" ON "test_papers" ("class_name","subject");