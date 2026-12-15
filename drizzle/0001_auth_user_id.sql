ALTER TABLE "public"."app_users" ADD COLUMN IF NOT EXISTS "auth_user_id" varchar(255);
ALTER TABLE "public"."app_users" ALTER COLUMN "auth_user_id" SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "app_users_auth_user_id_uq" ON "public"."app_users" USING btree ("auth_user_id");
