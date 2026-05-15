# Database Pattern

The database layer is Postgres-first and uses Prisma ORM plus Prisma Migrate. The Prisma schema in `packages/db/prisma/schema.prisma` is the code source of truth for normal relational models.

Supabase can be used later as a hosted Postgres target, but this project should not couple domain logic to Supabase-specific client APIs. Supabase Auth, RLS policies, Realtime, Storage, and frontend Supabase logic are separate future concerns.

## Connection Strategy

- `DATABASE_URL`: runtime Postgres connection string used by Prisma Client. Local development can point this at local Postgres. A future Supabase deployment can point this at the pooled Supabase connection.
- `MIGRATION_DATABASE_URL`: optional direct Postgres connection string used by Prisma Migrate. A future Supabase deployment should use the direct connection for migrations.
- `DIRECT_URL`: optional compatibility fallback if a tool or host uses that name.

The Prisma config uses `MIGRATION_DATABASE_URL`, then `DIRECT_URL`, then `DATABASE_URL` for migration commands.

## First Canonical Model

`ArtistProfile` is provider-agnostic. It stores normalized artist information that can be shared across music-interest sources and event providers.

`ArtistExternalIdentity` stores provider-specific identifiers. The unique `(provider, externalId)` constraint prevents duplicate mappings for one provider identity without assuming artist names are globally unique.

This pattern should be copied for future canonical entities such as events, venues, price snapshots, evidence records, and recommendations: keep the canonical table provider-neutral, then add mapping tables for provider-specific identifiers or raw payloads.

