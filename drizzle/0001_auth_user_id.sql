ALTER TABLE "public"."app_users" ADD COLUMN IF NOT EXISTS "auth_user_id" varchar(255);

-- Existing application users must be explicitly mapped to their Neon Auth user IDs.
-- Never guess or derive an authentication identity from an application UUID or email.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "public"."app_users"
    WHERE "auth_user_id" IS NULL
  ) THEN
    RAISE EXCEPTION
      'Migration 0001 requires an explicit auth_user_id mapping for every existing app_users row. Populate verified Neon Auth IDs, then rerun this migration.';
  END IF;
END
$$;

ALTER TABLE "public"."app_users" ALTER COLUMN "auth_user_id" SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "app_users_auth_user_id_uq"
  ON "public"."app_users" USING btree ("auth_user_id");
