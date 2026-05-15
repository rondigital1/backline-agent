# Schemas Package

Future boundary for domain contracts and structured output schemas.

The current source of truth for persisted relational models is Prisma in `packages/db/prisma/schema.prisma`. Do not mirror Prisma models here just to create duplicate TypeScript types; use generated Prisma types in database-facing code.

Add schemas here only when a non-database boundary needs stable contracts, such as:

- provider adapter inputs or outputs
- public API request or response shapes
- agent structured outputs
- evaluation fixtures or assertions

Those schemas should be introduced alongside the first consumer that needs them. This keeps the package from becoming a speculative mirror of future database tables, provider payloads, or recommendation logic.

This package intentionally has only a marker export right now.
