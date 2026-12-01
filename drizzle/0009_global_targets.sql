CREATE TABLE "global_targets" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"repo_url" text NOT NULL,
	"demo_url" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "assignments" ALTER COLUMN "ship_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "bugs" ALTER COLUMN "ship_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "global_id" integer;--> statement-breakpoint
ALTER TABLE "bugs" ADD COLUMN "global_id" integer;--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_global_id_global_targets_id_fk" FOREIGN KEY ("global_id") REFERENCES "public"."global_targets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bugs" ADD CONSTRAINT "bugs_global_id_global_targets_id_fk" FOREIGN KEY ("global_id") REFERENCES "public"."global_targets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "assignments_global" ON "assignments" USING btree ("round_id","raccoon_id","global_id") WHERE global_id is not null;--> statement-breakpoint
CREATE INDEX "bugs_global" ON "bugs" USING btree ("global_id");--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_one_target" CHECK (num_nonnulls(ship_id, global_id) = 1);