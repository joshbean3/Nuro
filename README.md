# Nuro (working name)

A daily mental workout built on neuroplasticity. Small habits, one Hard Thing, 3 curated things, spaced review, a weekly coach, and a practice map that grows and fades. Under 10 minutes a day.

**Status:** pre-build. Spec v0.2 and engineering plan are done. Next milestone: M0 (repo and tooling).

## Docs

| Doc | What it is |
|---|---|
| [docs/FRAMEWORK.md](docs/FRAMEWORK.md) | Product spec. What to build. Source of truth. |
| [docs/ENGINEERING_PLAN.md](docs/ENGINEERING_PLAN.md) | How we build: architecture, quality gates, milestones. |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Architecture decision log. |
| [docs/PRODUCT_BRIEF.md](docs/PRODUCT_BRIEF.md) | Product overview, research synthesis, competitive review. |
| [docs/IOS_HABIT_APP_REVIEW.md](docs/IOS_HABIT_APP_REVIEW.md) | Market and retention research behind the spec. |
| [data/studies.json](data/studies.json) | Study library. Every science claim in the app cites an ID from here. |
| [CLAUDE.md](CLAUDE.md) | Rules for Claude Code sessions. |

## Stack

Expo (React Native, TypeScript), Expo Router, SQLite (Drizzle), Skia, `ts-fsrs`, Jest, Maestro, EAS. Supabase sync and an LLM proxy come later. See [docs/DECISIONS.md](docs/DECISIONS.md).

## Getting started

Not yet runnable. M0 adds the app scaffold and these commands:

```bash
pnpm install
```

```bash
pnpm ios
```

```bash
pnpm test
```
