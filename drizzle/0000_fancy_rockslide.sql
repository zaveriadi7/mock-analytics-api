CREATE EXTENSION IF NOT EXISTS "pgcrypto";
--> statement-breakpoint
CREATE TABLE "content" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"external_id" text NOT NULL,
	"creator_id" uuid NOT NULL,
	"url" text NOT NULL,
	"platform" text NOT NULL,
	"views" integer NOT NULL,
	"likes" integer NOT NULL,
	"comments" integer NOT NULL,
	"shares" integer NOT NULL,
	"engagement_rate" numeric(6, 5) NOT NULL,
	"publish_date" timestamp with time zone NOT NULL,
	"sponsored" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "content_external_id_unique" UNIQUE("external_id")
);
--> statement-breakpoint
CREATE TABLE "creators" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"external_id" text NOT NULL,
	"handle" text NOT NULL,
	"platform" text NOT NULL,
	"followers" integer NOT NULL,
	"views_1d" integer NOT NULL,
	"views_7d" integer NOT NULL,
	"views_30d" integer NOT NULL,
	"engagement_rate" numeric(6, 5) NOT NULL,
	"watch_time_minutes" integer NOT NULL,
	"demographics" jsonb NOT NULL,
	"content_category" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "creators_external_id_unique" UNIQUE("external_id")
);
--> statement-breakpoint
ALTER TABLE "content" ADD CONSTRAINT "content_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "content_created_at_idx" ON "content" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "content_creator_id_idx" ON "content" USING btree ("creator_id");--> statement-breakpoint
CREATE INDEX "creators_created_at_idx" ON "creators" USING btree ("created_at");