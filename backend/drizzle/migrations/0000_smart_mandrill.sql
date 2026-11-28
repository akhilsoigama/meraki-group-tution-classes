CREATE TABLE IF NOT EXISTS "announcements" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(150) NOT NULL,
	"message" text,
	"type" varchar(20) NOT NULL,
	"image_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "attendance" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_id" integer NOT NULL,
	"date" date NOT NULL,
	"batch" varchar(50),
	"status" varchar(10) NOT NULL,
	"remark" text
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "expenses" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(150) NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"category" varchar(80),
	"expense_date" date NOT NULL,
	"receipt_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "fees" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_id" integer NOT NULL,
	"month" varchar(20) NOT NULL,
	"amount_due" numeric(10, 2) NOT NULL,
	"amount_paid" numeric(10, 2) DEFAULT '0' NOT NULL,
	"payment_mode" varchar(10),
	"transaction_id" varchar(100),
	"status" varchar(20) DEFAULT 'PENDING' NOT NULL,
	"due_date" date,
	"payment_date" date,
	"receipt_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "fees_transaction_id_unique" UNIQUE("transaction_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "inquiries" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_name" varchar(100) NOT NULL,
	"phone" varchar(15) NOT NULL,
	"class" varchar(50),
	"status" varchar(20) DEFAULT 'NEW' NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "marksheets" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_id" integer NOT NULL,
	"title" varchar(150) NOT NULL,
	"exam_name" varchar(100),
	"standard" varchar(20) NOT NULL,
	"academic_year" varchar(20),
	"file_url" text NOT NULL,
	"file_type" varchar(50) DEFAULT 'image/jpeg',
	"percentage" varchar(20),
	"total_marks" varchar(50),
	"status" varchar(20) DEFAULT 'VERIFIED' NOT NULL,
	"remarks" text,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "materials" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(150) NOT NULL,
	"subject" varchar(80) NOT NULL,
	"batch" varchar(50),
	"file_url" text NOT NULL,
	"type" varchar(20) NOT NULL,
	"has_unsolved_ques" boolean DEFAULT false NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "students" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"roll_no" varchar(20) NOT NULL,
	"batch" varchar(50) NOT NULL,
	"school_name" varchar(150),
	"dob" date,
	"parent_phone" varchar(15),
	"address" text,
	"payment_plan" varchar(20) DEFAULT '1_MONTH',
	"total_course_fee" numeric(10, 2) DEFAULT '10800',
	"fee_due_day" integer DEFAULT 5,
	"status" varchar(20) DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "students_roll_no_unique" UNIQUE("roll_no")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "test_marks" (
	"id" serial PRIMARY KEY NOT NULL,
	"test_id" integer NOT NULL,
	"student_id" integer NOT NULL,
	"marks_obtained" numeric(5, 2) NOT NULL,
	"remark" varchar(5),
	"notes" text
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tests" (
	"id" serial PRIMARY KEY NOT NULL,
	"test_name" varchar(100) NOT NULL,
	"test_type" varchar(5) NOT NULL,
	"subject" varchar(80) NOT NULL,
	"batch" varchar(50) NOT NULL,
	"total_marks" numeric(5, 2) NOT NULL,
	"test_date" date NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"phone" varchar(15) NOT NULL,
	"password" text NOT NULL,
	"role" varchar(10) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "worksheets" (
	"id" serial PRIMARY KEY NOT NULL,
	"class_name" varchar(20) NOT NULL,
	"chapter" varchar(150) NOT NULL,
	"title" varchar(255) NOT NULL,
	"file_url" text,
	"file_size" varchar(50),
	"solution_url" text,
	"solution_size" varchar(50),
	"has_solution" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "attendance" ADD CONSTRAINT "attendance_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "fees" ADD CONSTRAINT "fees_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "marksheets" ADD CONSTRAINT "marksheets_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "students" ADD CONSTRAINT "students_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "test_marks" ADD CONSTRAINT "test_marks_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "test_marks" ADD CONSTRAINT "test_marks_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "attendance_date_student_idx" ON "attendance" ("date","student_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "attendance_student_idx" ON "attendance" ("student_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "expenses_date_idx" ON "expenses" ("expense_date");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "fees_student_idx" ON "fees" ("student_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "fees_status_month_idx" ON "fees" ("status","month");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "marksheets_student_idx" ON "marksheets" ("student_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "marksheets_standard_idx" ON "marksheets" ("standard");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "students_user_idx" ON "students" ("user_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "students_batch_idx" ON "students" ("batch");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "test_marks_test_student_idx" ON "test_marks" ("test_id","student_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "test_marks_student_idx" ON "test_marks" ("student_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "tests_batch_type_date_idx" ON "tests" ("batch","test_type","test_date");