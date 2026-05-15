# DB Package

Postgres database access boundary.

This package owns Prisma schema, migrations, generated Prisma Client tooling, and the minimal Prisma Client access pattern.

## Commands

From the workspace root:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:deploy
pnpm db:studio
pnpm db:validate
```

`pnpm db:migrate` runs `prisma migrate dev` for local development. `pnpm db:deploy` runs committed migrations and is the command to use against hosted Postgres environments later.

## Connection URLs

`DATABASE_URL` is the runtime Postgres connection string used by Prisma Client.

`MIGRATION_DATABASE_URL` is optional and is used by Prisma Migrate when it is set. This lets the runtime app use a pooled connection string while migrations use a direct connection.

For future Supabase usage:

- keep this package Postgres-first and Prisma-first
- point `DATABASE_URL` at the Supabase pooled runtime connection
- point `MIGRATION_DATABASE_URL` at the Supabase direct connection
- do not couple domain code to the Supabase JavaScript client

## Current Models

`ArtistProfile` is the canonical normalized artist record. Artist names are not globally unique, so `displayName` and `normalizedName` are indexed but not unique.

`ArtistExternalIdentity` maps provider-specific identifiers to an `ArtistProfile`. The `(provider, externalId)` pair is unique, allowing Spotify artist IDs, Ticketmaster attraction IDs, Bandsintown artist IDs, manual aliases, or future provider IDs to point at the same canonical artist.

This package intentionally does not include repositories, provider clients, Supabase-specific features, auth, RLS policies, realtime features, jobs, AI workflows, scoring, or recommendation logic.
