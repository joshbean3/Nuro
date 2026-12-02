# Nuro (working name)

A daily mental workout built on neuroplasticity. Small habits, one Hard Thing, 3 curated things, spaced review, a weekly coach, and a practice map that grows and fades. Under 10 minutes a day.

**Status:** first-pass product. Every milestone (M0 to M10) is built and runs on the iOS simulator. See [docs/RELEASE.md](docs/RELEASE.md) for what works, known gaps and the TestFlight checklist.

## Docs

| Doc | What it is |
|---|---|
| [docs/FRAMEWORK.md](docs/FRAMEWORK.md) | Product spec. What to build. Source of truth. |
| [docs/ENGINEERING_PLAN.md](docs/ENGINEERING_PLAN.md) | How we build: architecture, quality gates, milestones. |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Architecture decision log. |
| [docs/RELEASE.md](docs/RELEASE.md) | What works, known gaps, release checklists. |
| [docs/BACKEND.md](docs/BACKEND.md) | The 3 Things curator: how it works, running it locally, deploying. |
| [docs/PRODUCT_BRIEF.md](docs/PRODUCT_BRIEF.md) | Product overview, research synthesis, competitive review. |
| [docs/IOS_HABIT_APP_REVIEW.md](docs/IOS_HABIT_APP_REVIEW.md) | Market and retention research behind the spec. |
| [data/studies.json](data/studies.json) | Study library. Every science claim in the app cites an ID from here. |
| [CLAUDE.md](CLAUDE.md) | Rules for Claude Code sessions. |

## Stack

Expo (React Native, TypeScript), Expo Router, SQLite (Drizzle), Skia, `ts-fsrs`, Jest, Maestro, EAS. Supabase sync and an LLM proxy come later. See [docs/DECISIONS.md](docs/DECISIONS.md).

## Getting started

Requires Node 22, pnpm 10, Xcode with an iOS simulator.

```bash
pnpm install
```

Build and run the development app on the simulator (first build takes several minutes):

```bash
pnpm ios
```

After the first build, start the dev server only:

```bash
pnpm start
```

Run every check CI runs (typecheck, lint, format, tests):

```bash
pnpm check
```

## 3 Things curator

Today's 3 come from a server-side Claude curator. To run it locally, see [docs/BACKEND.md](docs/BACKEND.md). Without it, the Library shows that the curator is not connected rather than placeholders.

## Troubleshooting

- `pod install` fails with "CocoaPods requires your terminal to be using UTF-8 encoding": add `export LANG=en_US.UTF-8` to your shell profile, then run `pnpm ios` again.
