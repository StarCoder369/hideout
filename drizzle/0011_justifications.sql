CREATE TABLE "justifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"ship_id" integer,
	"assignment_id" integer,
	"features" text DEFAULT '' NOT NULL,
	"deflation" text DEFAULT '' NOT NULL,
	"notes" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "justifications_ship_id_unique" UNIQUE("ship_id"),
	CONSTRAINT "justifications_assignment_id_unique" UNIQUE("assignment_id")
);
--> statement-breakpoint
ALTER TABLE "justifications" ADD CONSTRAINT "justifications_ship_id_ships_id_fk" FOREIGN KEY ("ship_id") REFERENCES "public"."ships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "justifications" ADD CONSTRAINT "justifications_assignment_id_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."assignments"("id") ON DELETE no action ON UPDATE no action;