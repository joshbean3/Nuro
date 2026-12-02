# Nuro: Decision Log

Architecture decision records, newest last. Each entry is short: the context, the decision, and what we give up. Add an entry for any choice that is hard to reverse. Never edit an accepted entry; supersede it with a new one.

Status values: Proposed, Accepted, Superseded by #N.

---

## 001. Expo managed workflow with a dev client and EAS
- **Status:** Accepted, 2026-12-02
- **Context:** Solo builder, iOS first, needs native modules (Skia, SQLite, haptics, notifications, Live Activities, RevenueCat).
- **Decision:** Expo (React Native + TypeScript) with Expo Router, continuous native generation (no committed `ios/` folder), a custom dev client, and EAS Build / Submit / Update.
- **Trade-off:** Some native features (Live Activities, widgets) need config plugins or `@bacons/apple-targets`. Accepted, since Expo Go is never used.

## 002. Single app repo, not a monorepo
- **Status:** Accepted, 2026-12-02
- **Context:** One app, one server function (P2), one builder.
- **Decision:** One Expo project at the repo root. A `supabase/` folder is added when sync is built.
- **Trade-off:** If a web app or shared packages appear later, we migrate to a workspace. Cheap to do then; costly to maintain now.

## 003. Local-first SQLite with Drizzle ORM
- **Status:** Accepted, 2026-12-02
- **Context:** Today must render offline and instantly. Journals must stay on device.
- **Decision:** `expo-sqlite` as the database, Drizzle ORM for typed schema, migrations and live queries. Tests run the same schema on `better-sqlite3` in memory.
- **Trade-off:** Drizzle's Expo driver is younger than raw SQL. Fallback: raw SQL migrations with a version table (ENGINEERING_PLAN §9).

## 004. Derived state is computed, not stored
- **Status:** Accepted, 2026-12-02
- **Context:** Weekly targets, repair rules, map decay and thresholds are design choices we will A/B test and change.
- **Decision:** Store raw facts (logs, checks, proposals, approvals). Compute weekly progress, weeks on target, glow and unlocks with pure functions in `src/domain`. Cache only where performance requires it, and make every cache rebuildable.
- **Trade-off:** More compute at read time. Data volumes are tiny (a few reps a day), so this is fine.

## 005. Pure domain layer, lint-enforced
- **Status:** Accepted, 2026-12-02
- **Context:** The rules are the product's promises (no resets, fair repair). They must be correct and easy to test.
- **Decision:** `src/domain/**` may not import React, React Native or Expo. Enforced by ESLint. Target ~100% branch coverage.
- **Trade-off:** Some adapter code in features. Worth it.

## 006. Local calendar dates and Monday weeks
- **Status:** Accepted, 2026-12-02
- **Context:** Week boundaries, DST and travel are the most likely source of user-visible unfairness ("I did it, why didn't it count?").
- **Decision:** Each log stores `local_date` (`YYYY-MM-DD`), `tz` (IANA) and `logged_at` (UTC). Weeks are Monday to Sunday by `local_date`. All date math goes through `src/domain/time` with an injected clock. `date-fns` for arithmetic.
- **Trade-off:** A user who crosses time zones can see a "long" or "short" day. We accept that and never double-count or drop a rep.

## 007. Styling with tokens and StyleSheet
- **Status:** Accepted, 2026-12-02
- **Context:** One visual system (FRAMEWORK §12), dark first, light later, Dynamic Type required.
- **Decision:** `src/theme/tokens.ts` plus a `useTheme()` hook and React Native `StyleSheet`. No raw colors or font sizes outside `theme/` (lint rule). Revisit a styling library (Unistyles) only if theming gets painful.
- **Trade-off:** A little boilerplate. No dependency risk.

## 008. Science claims enforced in code
- **Status:** Accepted, 2026-12-02
- **Context:** CLAUDE.md science rules are non-negotiable and the main legal and App Review risk.
- **Decision:** `data/studies.json` is validated with zod in CI. Citations render only via `<StudyBadge id>`, which throws in production for unknown or `verify: true` IDs and auto-tags animal studies. Displayed numbers come from the study's `number` field. `scripts/check-copy.ts` scans copy for banned words, em dashes, disease words and unsourced percentages.
- **Trade-off:** Copy authors (including Claude) must go through `src/copy` and the badge. That is the point.

## 009. Rules-based coach first, LLM later
- **Status:** Accepted, 2026-12-02 (mirrors FRAMEWORK v0.2 §8)
- **Context:** The coach is a core promise, but LLM cost, latency and safety are risks before product-market fit.
- **Decision:** v1 coach proposals come from `src/domain/coach` (ramp rule, rescue triggers) with reviewed copy templates. The P2 LLM only rephrases and asks one follow-up, via a single server proxy. Proposal logic stays deterministic.
- **Trade-off:** Less personal voice at launch.

## 010. Sync deferred until after the TestFlight checkpoint
- **Status:** Accepted, 2026-12-02
- **Context:** Supabase sync adds auth, conflict handling and privacy work before we know the loop works.
- **Decision:** No backend until after M4. Data export and "delete all data" exist locally from M4. Supabase auth and sync of non-journal data come after M4, before public launch.
- **Trade-off:** Testers who reinstall lose data. Acceptable for a 2-week test; warn them.

## 011. pnpm with a hoisted node linker
- **Status:** Accepted, 2026-12-02
- **Decision:** pnpm, with `node-linker=hoisted` in `.npmrc` for React Native compatibility. Lockfile committed. Node version pinned in `.nvmrc`.

## 012. Testing stack
- **Status:** Accepted, 2026-12-02
- **Decision:** Jest (`jest-expo`) for domain, data and component tests; React Native Testing Library for components; Maestro for end-to-end flows. See ENGINEERING_PLAN §4b for coverage targets.

## 013. Crash and analytics vendors
- **Status:** Accepted, 2026-12-02
- **Decision:** Sentry for crashes from M1. PostHog for product analytics from M2. A `beforeSend` scrubber removes journal text, saved-item text, card answers and names. The scrubber is tested.
- **Trade-off:** Two vendors. Both have generous free tiers and Expo support.

## 014. Design reference screenshots live outside the repo
- **Status:** Accepted, 2026-12-02
- **Context:** About 470 MB of reference screenshots (Oura, Open, TIDE, pillowtalk, Fabulous, Life Reset) made git unusably slow, especially from an iCloud-synced folder.
- **Decision:** The repo holds only the Nuro concept boards (`design/concepts/`). Reference screenshots stay outside git, in the original Desktop folder. Findings from them are summarized in `docs/PRODUCT_BRIEF.md` Section 6.
- **Trade-off:** The references aren't versioned or available on other machines. Acceptable: they are third-party screenshots for inspiration, not project source.

## 015. Expo SDK 58 conventions and ESLint 9
- **Status:** Accepted, 2026-12-02
- **Context:** M0 scaffolded on Expo SDK 58. Some SDK 58 conventions differ from the original plan, and the newest ESLint (10) breaks `eslint-plugin-react`, which `eslint-config-expo` depends on.
- **Decision:** Routes live in `src/app/` (the SDK 55+ default). Config stays in `app.json` until M4 needs environment variants. ESLint is pinned to `^9` until `eslint-plugin-react` supports 10. Router tests use the async `renderRouter` from `expo-router/testing-library` (RNTL 14+, Jest 30).
- **Trade-off:** One major version behind on ESLint. Revisit when `eslint-plugin-react` lists ESLint 10 as a peer.

## 016. Raw SQL repositories behind a small Db interface (supersedes 003)
- **Status:** Accepted, 2026-12-02
- **Context:** Drizzle's Expo migrations need a Babel inline-import plugin and generated migration bundles. Our schema is about eight small tables.
- **Decision:** Repositories use plain SQL through a five-method `Db` interface (`src/data/db.ts`). On device it wraps `expo-sqlite`'s synchronous API; in tests it wraps `better-sqlite3` in memory with the same migrations. Migrations are an append-only array keyed by `PRAGMA user_version`. Writes call `notifyChange()`, and screens re-query through `useDbVersion()`.
- **Trade-off:** No generated types for rows; each repository maps rows by hand and is covered by tests.

## 017. Weekly rule interpretations
- **Status:** Accepted, 2026-12-02
- **Context:** FRAMEWORK §6b leaves edge cases open.
- **Decision:** One rep per habit per local day counts. A habit created mid-week has its target capped at the days remaining. Paused and archived days are removed from the target; a week where every habit is paused neither extends nor breaks the run. Auto-repair applies only once a week has ended. Earn back needs 3 reps across any habits on Monday to Wednesday of the following week.
- **Trade-off:** Earn back counts reps across habits rather than per habit, which is more forgiving. Revisit with TestFlight data.

## 018. Purchases behind a seam until RevenueCat is configured
- **Status:** Accepted, 2026-12-02
- **Context:** RevenueCat needs an account, App Store Connect products and API keys, and `react-native-purchases` needs a native rebuild. None of that exists yet.
- **Decision:** All entitlement checks go through `src/services/purchases.ts` (`hasPlus`, `purchase`, `restore`). Today it is a stub: dev builds read a Settings toggle, release builds are always free, and purchase reports "not connected". Gating rules live in `src/domain/plus`. Wiring RevenueCat replaces only the service file.
- **Trade-off:** The paywall cannot complete a purchase yet. It is honest about that in-app.

## 019. Rescue and Hard Thing interpretations
- **Status:** Accepted, 2026-12-02
- **Decision:** A habit needs rescue after 5 days without a rep (FRAMEWORK says "2+ misses", which is ambiguous with weekly targets). "Make it smaller" lowers the weekly target by one until the coach proposes stepping back up; it does not auto-restore. The Hard Thing shows on Today until the weekly count is met; Hard Thing reps grow their theme's branch at 2x but are not habit reps and do not change weekly targets.

## 020. Live 3 Things from a server-side Claude curator
- **Status:** Accepted, 2026-12-02 (supersedes the human-picked batch in FRAMEWORK v0.2 §9)
- **Context:** The owner wants 3 Things available from day 1, researched fresh from YouTube, Substack and the open web, free and accessible first, with safety guardrails, shown as three embedded boxes.
- **Decision:**
  - One curation module (`server/curation`, plain TypeScript, no React Native) runs in two hosts: a local Node dev server (`pnpm curation:dev`) and a Supabase Edge Function for production. The app only ever calls the HTTP endpoint (`EXPO_PUBLIC_CURATION_URL`); the API key never ships in the app, and lint forbids importing the SDK under `src/`.
  - Model `claude-opus-5-5` with `web_search_20260209` and a strict `submit_picks` tool (structured outputs are incompatible with citations, which web search produces). `pause_turn` is resumed with a cap. Server-side refusal fallbacks are on (`fallbacks: "default"`).
  - Guardrails in four layers: prompt rules, search-level domain blocklist, server validation (host/kind match, unsafe-term screen, length limits), and live link verification (YouTube oEmbed; page fetch with paywall-marker check). Unverifiable picks are dropped, never shown.
  - "Ping on open" is implemented as: on every app open, fetch only if today's 3 are not already cached on the device. Caching per day (device) and per day plus interest set (server) keeps the 3 stable through the day, keeps "done for today" meaningful, and avoids paying for a web-research run on every open.
- **Trade-off:** Opening the app the first time each day can take tens of seconds while research runs; the Library shows a loading state and the sample batch covers failures. Cost scales with distinct interest sets per day, not with opens.

## 021. Today's 3 on Today; Practice split into Habits and Review
- **Status:** Accepted, 2026-12-02 (owner request)
- **Decision:** Today's 3 render on Today as a one-open-at-a-time accordion of three compact boxes, so all three are visible without scrolling past them; expanding shows the full item. Tabs are Today, 3 Things, Habits, Review, You: Today's 3 appear both on Today and on their own tab, rendered by one shared component reading the same data, so state stays in sync. Tune topics lives in the Today's 3 section; saved items live in Review, where they become recall cards. Visual styling stays minimal because the UI and branding will be redone; the structure and behavior are what this decision fixes.
- **Trade-off:** Today gets longer. The accordion keeps the collapsed footprint to three short rows.
