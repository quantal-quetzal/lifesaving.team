-- Additive: old training groups and sessions are not deleted or changed.
CREATE TABLE "training_planning_project" (
  "id" STRING(36) NOT NULL,
  "training_group_id" STRING NOT NULL,
  "snapshot" JSONB NOT NULL,
  "revision" INT4 NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "training_planning_project_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "training_planning_project_training_group_id_idx" ON "training_planning_project" ("training_group_id");
