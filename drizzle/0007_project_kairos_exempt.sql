ALTER TABLE "projects" ADD COLUMN "kairos_exempt_note" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "kairos_exempt_by" integer;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_kairos_exempt_by_users_id_fk" FOREIGN KEY ("kairos_exempt_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;