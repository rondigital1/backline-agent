# Architecture Notes

This repository is the foundation for an event recommendation agent.

The core domain is event discovery, evidence gathering, availability and pricing research, and recommendation. The product may start with music events because Spotify can provide an initial source of user interests, but Spotify is only one future interest-ingestion provider. The system should remain able to support other event categories such as sports teams, conferences, comedy, venues, festivals, and manually followed topics.

## Boundary Principles

- Apps orchestrate package capabilities and own runtime entry points.
- Shared business contracts belong in `packages/schemas`.
- Event discovery providers and user-interest providers belong in `packages/providers`.
- AI workflow orchestration belongs in `packages/agent`.
- Database access belongs in `packages/db`.
- Logging, metrics, and tracing helpers belong in `packages/observability`.
- Cross-cutting helpers belong in `packages/shared` only when they are truly generic.
- Packages should avoid circular dependencies.

## Apps

| App | Responsibility |
| --- | --- |
| `apps/web` | Future dashboard for discovered events, evidence, price snapshots, recommendation reasoning, confidence, and user decisions. |
| `apps/worker` | Future entry point for scheduled scans and agent runs. It should orchestrate packages rather than contain core business logic. |

## Packages

| Package | Responsibility |
| --- | --- |
| `packages/schemas` | Domain contracts and structured output schemas for event, evidence, recommendation, provider, and user-decision data when those contracts are introduced. |
| `packages/config` | Typed runtime configuration loading and validation when environment-specific config is introduced. |
| `packages/db` | Database client setup and repository-style access when persistence is introduced. |
| `packages/providers` | Future provider integrations, including event APIs such as Ticketmaster and user-interest sources such as Spotify. Spotify should live here as an interest source, not at the center of the architecture. |
| `packages/agent` | Future AI workflow for researching events, validating evidence, scoring recommendations, and producing structured outputs. It should depend on provider and schema contracts rather than provider-specific details. |
| `packages/evals` | Future evaluation fixtures, regression checks, and quality measurement around provider data, evidence quality, and recommendation outputs. |
| `packages/observability` | Future logging, metrics, tracing, and operational helpers shared by apps and packages. |
| `packages/shared` | Small generic utilities that are not domain, provider, database, or agent logic. |

## Expected Dependency Direction

The intended direction is:

```text
apps -> packages
agent -> schemas/providers/config/observability/shared
providers -> schemas/config/observability/shared
db -> schemas/config/observability/shared
evals -> schemas/agent/providers/shared
```

This is guidance, not a fully enforced dependency graph yet. Future PRs should add enforcement only when the codebase has enough surface area to justify it.

## Explicit Non-Goals For This Foundation

This foundation does not implement:

- Spotify OAuth or Spotify API access.
- Ticketmaster or other event-provider clients.
- LangGraph, LangChain, OpenAI, or other AI workflow dependencies.
- Prompts, agent graphs, scoring, pricing, or recommendation logic.
- Evidence-gathering or research workflows.
- Database schema, migrations, or persistence.
- Authentication, notifications, queues, jobs, or deployment infrastructure.

