-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "artist_profiles" (
    "id" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "normalized_name" TEXT NOT NULL,
    "sort_name" TEXT,
    "primary_image_url" TEXT,
    "genres" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "popularity_score" INTEGER,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "artist_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "artist_external_identities" (
    "id" TEXT NOT NULL,
    "artist_profile_id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "external_id" TEXT NOT NULL,
    "external_url" TEXT,
    "raw_provider_data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "artist_external_identities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "artist_profiles_display_name_idx" ON "artist_profiles"("display_name");

-- CreateIndex
CREATE INDEX "artist_profiles_normalized_name_idx" ON "artist_profiles"("normalized_name");

-- CreateIndex
CREATE INDEX "artist_profiles_deleted_at_idx" ON "artist_profiles"("deleted_at");

-- CreateIndex
CREATE INDEX "artist_external_identities_artist_profile_id_idx" ON "artist_external_identities"("artist_profile_id");

-- CreateIndex
CREATE INDEX "artist_external_identities_provider_idx" ON "artist_external_identities"("provider");

-- CreateIndex
CREATE UNIQUE INDEX "artist_external_identities_provider_external_id_key" ON "artist_external_identities"("provider", "external_id");

-- AddForeignKey
ALTER TABLE "artist_external_identities" ADD CONSTRAINT "artist_external_identities_artist_profile_id_fkey" FOREIGN KEY ("artist_profile_id") REFERENCES "artist_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
