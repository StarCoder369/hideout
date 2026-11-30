ALTER TABLE "items" ADD COLUMN "value_cents" integer;--> statement-breakpoint
UPDATE "items" SET "value_cents" = round("price" * coalesce((SELECT ("config"->>'acornCents')::numeric FROM "seasons" ORDER BY "starts_at" DESC LIMIT 1), 25));--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "value_cents" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "price_multiplier" numeric(3, 2) DEFAULT 1 NOT NULL;
