# Events Ticket Agent

Foundation TypeScript monorepo for an AI-powered event recommendation agent.

The product direction is an event recommendation system that can eventually discover events, gather evidence, inspect availability and pricing signals, reason over user preferences, and recommend whether an event is worth buying, watching, waiting on, or skipping.

The first version may use Spotify as a user-interest source for music discovery, but the architecture is not Spotify-centric. Event discovery, provider ingestion, recommendation workflows, and dashboard surfaces are kept separate so future categories such as sports teams, conferences, comedy, venues, festivals, and manually followed topics can be added without rewriting the agent core.

## Setup

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm lint
```

`pnpm install` is the workspace install command. The root package intentionally does not define an `install` lifecycle script, because that would run during dependency installation.

Copy values from `.env.example` into a local `.env` file when an app needs runtime configuration. The config package validates environment variables with Zod and exposes typed config through `@events-ticket-agent/config`.

## Repository Structure

```text
apps/
  web/       Future dashboard surface.
  worker/    Future scheduled scan and agent-run entry point.
packages/
  agent/          Future AI workflow orchestration.
  config/         Future typed runtime configuration.
  db/             Future database access boundary.
  evals/          Future evaluation harnesses and fixtures.
  observability/ Future logging, metrics, and tracing helpers.
  providers/     Future event and user-interest provider integrations.
  schemas/       Future domain contracts and structured outputs.
  shared/        Small cross-package utilities.
docs/
  architecture.md
  database.md
```

## Scripts

- `pnpm dev` runs app-level dev placeholders.
- `pnpm typecheck` runs the TypeScript project-reference build.
- `pnpm test` runs package test scripts when they exist.
- `pnpm lint` runs package lint scripts when they exist; this skeleton currently has no lint tool configured.
- `pnpm clean` removes generated package build output when package clean scripts exist.
- `pnpm db:generate` generates the Prisma Client.
- `pnpm db:migrate` creates and applies local Prisma migrations.
- `pnpm db:deploy` applies committed migrations to a Postgres target.
- `pnpm db:studio` opens Prisma Studio.

## Current Scope

This repository currently contains package boundaries, TypeScript configuration, placeholder package exports, typed configuration loading, initial Prisma/Postgres database tooling, and documentation. It does not include provider clients, OAuth, AI dependencies, prompts, recommendation logic, queues, notifications, or deployment configuration.
