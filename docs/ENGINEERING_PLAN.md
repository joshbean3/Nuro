# Nuro: Engineering Plan

Updated: 2026-12-02
Owner: solo builder with Claude Code
Companion docs: `docs/FRAMEWORK.md` (what to build), `docs/DECISIONS.md` (why the tech is the way it is), `docs/PRODUCT_BRIEF.md` (context).

This document is how we build. If FRAMEWORK.md says *what*, this says *how, in what order, and how we know it's done*.

---

## 1. Engineering principles

1. **The spec is the source of truth.** Every milestone starts by re-reading the relevant FRAMEWORK.md sections. If the code needs to differ from the spec, update the spec in the same PR.
2. **Domain logic is pure and tested.** Weekly targets, repair, earn back, the ramp rule, map decay and unlocks are plain TypeScript functions with no React Native imports. They get the most tests because they carry the most promises to the user.
3. **Local-first.** The device database is the source of truth. Today must render from local data with no network. Sync comes later and is additive.
4. **Science rules are enforced by code, not memory.** Citations render only through `<StudyBadge>`. CI validates `studies.json` and scans copy for banned words.
5. **Small, reviewable changes.** One branch per slice of a milestone. Each PR leaves `main` releasable.
6. **Build the risky thing first.** The core loop ships to 10 testers before onboarding, the coach or monetization exist.
7. **Accessibility and Reduce Motion are part of done**, not a polish pass.
8. **No secrets in the app.** Ever. Keys live in EAS secrets and server functions.

---

## 2. Step 0: environment (before any code)

| Item | Action | Why |
|---|---|---|
| Project location | Done: `~/Developer/Nuro` (not iCloud-synced) | iCloud made git and Metro crawl |
| Node | Node 22 LTS (installed: 22.16.0). Pin in `.nvmrc` | Reproducible builds |
| Package manager | pnpm (installed), with `node-linker=hoisted` in `.npmrc` | Fast, strict; hoisted mode avoids React Native resolution issues |
| Xcode | 27.2 (installed) with an iOS simulator | Dev client builds |
| Watchman | `brew install watchman` | Faster, more reliable Metro file watching |
| EAS CLI | `pnpm add -g eas-cli`, log in to an Expo account | Cloud builds, TestFlight submission, OTA updates |
| Apple Developer Program | Enroll (paid, annual) | Needed for TestFlight at M4. Enroll early; approval can take days |
| GitHub | Repo exists (`joshbean3/Nuro`); enable branch protection on `main` once CI exists | Keeps `main` green |
| Design assets | Done: concept boards in `design/concepts/`; reference screenshots kept outside git (DECISIONS 014) | Keeps the app repo light |

---

## 3. Architecture

### 3a. Shape
A single Expo app (no monorepo). A `supabase/` folder arrives only when sync is built.

```
nuro/
├─ src/
│  ├─ app/                   # Expo Router routes only (SDK 55+ default). Thin: compose features, no logic
│  │  ├─ index.tsx           # entry gate: redirects to /today (M5: to onboarding if not done)
│  │  ├─ (tabs)/             # today.tsx, practice.tsx, library.tsx, you.tsx, _layout.tsx
│  │  ├─ (modals)/           # coach-check, rescue, paywall, celebration, primers
│  │  ├─ onboarding/         # [slug].tsx keyed by FRAMEWORK §4a slugs
│  │  └─ _layout.tsx         # providers, fonts, db init, splash
│  ├─ domain/                # PURE TS. No React, no Expo imports (lint-enforced)
│  │  ├─ time/               # local dates, ISO weeks (Mon start), tz handling
│  │  ├─ habits/             # weekly target, week record, repair, earn back, lifetime reps
│  │  ├─ ramp/               # ramp rule, graduation (SRBAI)
│  │  ├─ map/                # grow, fade (21-day half-life), floor, links
│  │  ├─ unlocks/            # tenure unlock rules
│  │  └─ coach/              # rules-based proposals, rescue triggers, template selection
│  ├─ data/                  # SQLite schema (Drizzle), migrations, repositories
│  ├─ features/              # today/, practice/, library/, you/, coach/, onboarding/, hard-thing/
│  │                         #   each: components, hooks, feature-level tests
│  ├─ ui/                    # design system: Text, Button, Card, Row, Sheet, Badge, Branch, Bud
│  ├─ theme/                 # tokens.ts (color, type, space, radius, motion), useTheme
│  ├─ science/               # studies.json types (zod), loader, StudyBadge, claim guard
│  ├─ services/              # haptics.ts, notifications.ts, analytics.ts, purchases.ts, crash.ts
│  └─ copy/                  # all user-facing strings and coach templates, keyed
├─ data/studies.json         # the study library (stays at repo root per CLAUDE.md)
├─ scripts/                  # validate-studies.ts, check-copy.ts
├─ e2e/                      # Maestro flows
├─ docs/
└─ .github/                  # CI workflows, PR template
```

### 3b. Dependency rule
`src/app → features → (ui, services, data, science, copy) → domain`. Arrows point inward only. `domain` imports nothing from the app. Enforced with ESLint `no-restricted-imports` (and `import/no-restricted-paths`).

### 3c. Data flow
- Writes: UI event → feature hook → repository (Drizzle) → SQLite → live query updates the screen.
- Derived state (this week's progress, weeks on target, map glow) is computed by `domain` functions from raw logs. It is **not stored**, except as a cache that can be rebuilt. This keeps rules changeable without migrations.
- Ephemeral UI state (sheet open, timer running): local component state, or a small Zustand store if it is shared.

### 3d. Time model (the most bug-prone area)
- A rep belongs to a **local calendar date** (`YYYY-MM-DD`) in the time zone the user was in when they logged it. Store `local_date`, `tz` and a UTC `logged_at`.
- Weeks are Monday to Sunday by local date. Never compute weeks from UTC timestamps.
- Travel and DST: a day is never double-counted or lost. Test both directions.
- All date math goes through `src/domain/time`. Nothing else calls `new Date()` directly. Inject a clock so tests control "now."

---

## 4. Quality gates

### 4a. Tooling
- TypeScript `strict`, `noUncheckedIndexedAccess`.
- ESLint (Expo config) + Prettier. Custom rules:
  - `expo-haptics` importable only in `src/services/haptics.ts`.
  - `src/domain/**` cannot import `react`, `react-native` or `expo*`.
  - No raw hex colors or font sizes outside `src/theme`.
  - No string literals in JSX under `src/features` (copy lives in `src/copy`). Warn level until M5.
- `scripts/validate-studies.ts` (zod): unique IDs, required fields, `usedIn` slugs exist in a known slug list, `verify` is boolean, animal types detectable.
- `scripts/check-copy.ts`: scans `src/copy` for banned words (rewire, unlock, supercharge, boost, streak), em dashes, disease words, and any `%` not sourced from a study's `number` field.

### 4b. Testing strategy

| Layer | Tool | What | Target |
|---|---|---|---|
| Domain | Jest (`jest-expo` preset, node env for `domain/`) | Week boundaries, DST, tz travel, repair, earn back, ramp thresholds, decay and floor math, unlock timing | ~100% branch coverage on `domain/` |
| Data | Jest + Drizzle on `better-sqlite3` in memory | Migrations apply cleanly; repositories round-trip | Every repository |
| Components | React Native Testing Library | StudyBadge enforcement, Today states (empty, partial, done for today), habit row logging | Key components and every screen state |
| End to end | Maestro | Core loop: open, log rep, done for today. Later: onboarding, review session, coach approve | Runs before each TestFlight build |
| Manual | Checklist in PR template | VoiceOver labels, largest Dynamic Type, Reduce Motion, dark/light, small phone (SE size) | Every UI PR |

### 4c. CI (GitHub Actions, on every PR and push to `main`)
1. `pnpm install --frozen-lockfile`
2. `pnpm typecheck`
3. `pnpm lint`
4. `pnpm test --coverage`
5. `pnpm validate:studies`
6. `pnpm check:copy`

Branch protection: `main` requires CI green. EAS builds run on tags (`v*`) or manually, not on every PR.

### 4d. Definition of done (every PR)
- [ ] Matches the FRAMEWORK.md section it implements (or updates the spec in the same PR)
- [ ] Tests added for new logic; CI green
- [ ] No science claim without `<StudyBadge>`; no number outside a study's `number` field
- [ ] Copy follows style rules (plain, short, no em dashes, no hype words, no shame)
- [ ] VoiceOver labels, Dynamic Type at the largest size, Reduce Motion fallback checked
- [ ] Haptics go through `haptics.ts` only
- [ ] Screenshots or a screen recording in the PR for UI changes

---

## 5. Workflow

- **Branching:** trunk-based. Short branches off `main`: `m2/weekly-targets`, `m3/map-decay`, `fix/dst-week-boundary`. Squash-merge.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:`), present tense.
- **PRs:** one slice per PR, ideally under ~400 lines changed. PR template carries the definition of done.
- **Milestone tracking:** one GitHub milestone per M-number, issues per slice. The milestone table below is the backlog until then.
- **Versioning:** semantic version in `app.json` (later `app.config.ts`); build numbers auto-incremented by EAS.
- **Decisions:** any choice that is hard to reverse gets an entry in `docs/DECISIONS.md`.
- **Working with Claude Code:** one milestone slice per session. Start each session by reading CLAUDE.md, the relevant FRAMEWORK.md sections and this plan's milestone entry. End with tests green, the milestone checklist updated, and a commit.

---

## 6. Environments and release

| Environment | How | Who |
|---|---|---|
| Local | Expo dev client on the iOS simulator and a physical iPhone | Builder |
| Preview | EAS Build `preview` profile, internal distribution or TestFlight internal | Builder + a few |
| TestFlight external | EAS Build `production` profile, submitted with EAS Submit | 10 testers at M4, more later |
| Production | App Store | Public at v1 |

- **Config:** `app.json` until M4; at M4 it becomes `app.config.ts`, which reads `APP_ENV` (`development`, `preview`, `production`) for bundle ID suffixes, app name and analytics keys. Secrets live in EAS environment variables, never in git.
- **OTA updates:** EAS Update for JS-only fixes on the preview and production channels. Never use OTA to change what App Review approved (paywall, claims, data use).
- **Release checklist** (lives in `docs/RELEASE.md` from M4): version bump, changelog, Maestro pass, manual a11y pass, study verify check, privacy manifest, App Review notes.

---

## 7. Observability and privacy

- **Crashes:** Sentry (`@sentry/react-native`) from M1, with source maps uploaded by EAS.
- **Product analytics:** PostHog from M2, so the M4 checkpoint can measure activation and return. Events follow review doc Section 14.
- **Never sent to analytics or crash reports:** journal text, "why I saved this" text, card answers, names. Scrub in a `beforeSend` hook and test it.
- **Journals:** encrypted on device (SQLCipher via `expo-sqlite` or a separate encrypted store, decided in M7). Never synced unless the user opts in per feature.
- **Metrics guardrail:** median in-app minutes per day. Alert if it exceeds 10.

---

## 8. Milestones

**Status (2026-12-02):** first pass of M0 to M10 is built and running on the simulator. Hardware, accounts and human tasks (testers, curation, study verification, store setup) remain; see `docs/RELEASE.md` for the gap list.

Effort is in focused working sessions. Each milestone ends with a demo on a real phone.

### M0: Repo and tooling (1 session)
- [x] Expo SDK 58 (RN 0.88, React 19.3, TS 6), Expo Router with typed routes, `expo-dev-client`
- [x] Entry gate (`src/app/index.tsx`) and 4 tabs with placeholder screens; minimal color tokens
- [x] pnpm 10 (pinned via `packageManager`, hoisted linker), `.nvmrc`
- [x] TypeScript strict + `noUncheckedIndexedAccess`; `@/*` path alias to `src/*`
- [x] ESLint 9 flat config with architecture rules (pure domain, haptics module, no raw colors), verified with probe files; Prettier
- [x] Jest 30 + `jest-expo` + RNTL 14; router smoke test (entry redirect, 4 tabs)
- [x] CI workflow (typecheck, lint, format, test); PR template; README
- [x] Runs in the simulator (dev build, iOS 26.2)
- [ ] Runs on a physical iPhone
- [ ] CI green on the first PR; branch protection on `main`
- **Done when:** a blank 4-tab app runs in the simulator and on a phone; CI is green on a PR.

### M1: Foundation (1 session)
- `theme/tokens.ts` (dark values from FRAMEWORK §12, placeholder light values), fonts (Instrument Sans, JetBrains Mono, Caveat) via `expo-font`.
- UI primitives: `Text` (iOS text styles, Dynamic Type), `Button` (56pt primary), `Row`, `Card`, `Sheet`.
- `science/`: zod schema, loader, `<StudyBadge id>` with prod-throw / dev-red behavior and an automatic animal tag. `validate-studies` and `check-copy` scripts in CI.
- `services/haptics.ts` with the review doc §11 event map and a settings toggle stub.
- Sentry wired.
- Hidden "component gallery" screen (dev builds only).
- **Done when:** the gallery shows every primitive in both themes at default and largest Dynamic Type; StudyBadge tests cover unknown, verify-blocked and animal IDs.

### M2: Core loop (2 to 3 sessions)
- `domain/time` with an injected clock; `domain/habits`: weekly progress, on-target, auto-repair, earn back, lifetime reps, weeks on target. Exhaustive unit tests (DST, tz travel, week edges, mid-week habit creation, paused habits).
- `data/`: SQL schema (DECISIONS 016) for `User`, `FocusArea`, `Habit`, `HabitLog`, `Unlock`; first migration; repositories with tests.
- Today screen (Stem layout): habit rows with weekly dots, one-tap log with bud animation and haptic, undo, "Done for today" end state, empty state. Seed plan (3 habits) behind a dev switch in place of onboarding.
- PostHog with the core events for this loop.
- **Done when:** a user can log reps for a simulated 3 weeks (via clock injection in dev) and see correct weekly progress, repair and earn back; the Maestro core-loop flow passes.

### M3: Practice map v1 (2 sessions)
- `domain/map`: grow, fade, floor, links, hard reps 2x; property tests (glow never negative, floor monotonic in lifetime reps).
- Skia rendering: Week view (weekly rows) and tree view (fixed layout), rep pulse, dormant desaturation, Reduce Motion variant. Permanent caption.
- You tab: map, lifetime reps, weeks on target.
- Performance check: 60 fps on an older supported iPhone with a year of seeded data.
- **Done when:** the map matches the decay math on a seeded dataset, and the a11y pass is done (the map has a text summary for VoiceOver).

### M4: TestFlight checkpoint (1 session + 2 weeks of testing)
- EAS build profiles, app icon placeholder, TestFlight external group.
- Minimal settings: reminder time per habit, haptics toggle, data export, delete all data.
- One daily reminder at the habit's anchor time (`expo-notifications`).
- `docs/RELEASE.md`.
- Recruit 10 testers. Watch 3 people use it live.
- **Exit criteria:** activation (2 reps on 2 days within 72 hours) and week-2 return measured. Top 3 loop problems written up and fixed before M5. If activation is weak, iterate on M2/M3 instead of moving on.

### M5: Onboarding (2 sessions)
- Screens 1 to 16 by slug (FRAMEWORK §4a), evidence cards with chart components, plan builder writing real habits, first rep and first bud, notification priming with provisional fallback, Sign in with Apple stub (account optional), trial timeline and paywall placeholders.
- `domain/unlocks` with tests; empty states for locked features.
- **Done when:** a fresh install reaches Today in about 4 minutes with a real plan and one logged rep; the Maestro onboarding flow passes.

### M6: Library and review (2 sessions)
- 3 Things from a bundled weekly batch (JSON, human-picked), interest picker, done-for-today state.
- Save-with-why, `Card` creation, `ts-fsrs` scheduling, review session (type before reveal, 4 grades), daily limits.
- **Done when:** FSRS scheduling is tested against known intervals, and review respects limits and topic mixing.

### M7: Coach v1 and rescue (2 sessions)
- `domain/coach`: ramp proposals, SRBAI schedule, graduation, rescue triggers, template selection with study IDs. Fully unit tested.
- Form check modal (story cards, approve / edit / not now), SRBAI input, rescue flow, Back at it moment.
- Journal storage decision (encryption) recorded in DECISIONS.md.
- **Done when:** a simulated 6-week history produces the expected proposals, and the user's approve/edit choices persist and change the plan.

### M8: Hard Thing (1 session)
- Themes, frequency, full-screen timer, Live Activity (via `@bacons/apple-targets` or the current recommended Expo approach), effort card gated on NP27 verification.
- **Done when:** the timer survives backgrounding and lock, and Hard Thing reps count 2x on the map.

### M9: Monetization (1 session)
- RevenueCat products, entitlement gating per FRAMEWORK §15, paywall, trial timeline, restore, day 5 reminder, cancel deep link.
- **Done when:** the sandbox purchase, restore and cancel paths are tested, and the free tier keeps the full habit loop.

### M10: Launch prep (1 to 2 sessions)
- Privacy manifest, account deletion, review prompt logic, App Review notes, lawyer review of onboarding copy, all shipped studies verified, App Store assets.
- **Done when:** the release checklist passes and the build is submitted.

### Parallel tracks (not code)
- Verify the 9 `verify: true` studies, NP27 first.
- Name: trademark and App Store search, decision before M10 branding.
- Light-mode token values before M4.
- Curate the first 4 weekly 3 Things batches before M6.

---

## 9. Technical risks and spikes

| Risk | Spike (when) | Fallback |
|---|---|---|
| Time zone and DST bugs in weekly logic | Write the test matrix first in M2 | Simplify: week by device tz at log time, recompute nothing retroactively |
| Skia map performance with a year of data | 1-hour spike at the start of M3 | Pre-aggregate by week; render the tree from aggregates |
| Live Activities in Expo | 1-hour spike before M8 | Ship the in-app timer first; Live Activity in P2 |
| Drizzle + expo-sqlite migrations on device | Prove in M2 with a second migration | Raw SQL migrations with a version table |
| App Review on claims and the paywall | Lawyer review and App Review notes in M10 | Remove any card whose claim is challenged; badges make this a data change |
| iCloud and repo performance | Step 0 | n/a |

---

## 10. First three sessions, concretely

1. **Session 1 (M0):** move the repo out of iCloud; scaffold the Expo app into the existing repo; set up lint, test, CI and the PR template; verify that a 4-tab app runs on a phone.
2. **Session 2 (M1):** tokens, fonts, UI primitives, `StudyBadge` with tests, study and copy validators in CI, haptics module, component gallery.
3. **Session 3 (M2, part 1):** `domain/time` and `domain/habits` with the full test matrix written first, then the Drizzle schema and repositories.
