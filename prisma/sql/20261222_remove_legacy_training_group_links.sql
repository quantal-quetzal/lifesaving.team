-- Remove obsolete links from legacy sessions and series to deleted training groups.
ALTER TABLE "training_session" DROP COLUMN IF EXISTS "training_group_id";
ALTER TABLE "training_series" DROP COLUMN IF EXISTS "training_group_id";
