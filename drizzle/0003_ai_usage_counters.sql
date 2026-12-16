CREATE TABLE IF NOT EXISTS "ai_usage_counters" (
  "scope" varchar(200) PRIMARY KEY NOT NULL,
  "window_start" timestamptz NOT NULL,
  "request_count" integer NOT NULL DEFAULT 0,
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "ai_usage_counters_window_idx"
  ON "ai_usage_counters" ("window_start");
