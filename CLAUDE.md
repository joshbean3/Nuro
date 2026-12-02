# Nuro: project rules for Claude Code

Read `docs/FRAMEWORK.md` before building anything. It is the product spec.
Read `docs/ENGINEERING_PLAN.md` for how to build it: architecture, quality gates and the milestone you are on.

## What this app is
A daily mental workout built on neuroplasticity: your brain changes with what you repeat, at any age, and effort is the signal. Small habits, one Hard Thing, 3 curated things, spaced review, a weekly AI coach, and a practice map that grows and fades.

## Science rules (non-negotiable)
- Every science claim in UI copy, cards or coach output references an `id` from `data/studies.json`.
- Never display a number that isn't in that study's `number` field.
- Studies with `verify: true` cannot ship on a screen until the DOI and numbers are confirmed.
- Animal studies show an "Animal study" tag.
- Follow the "Never claim" list in FRAMEWORK.md Section 13. No disease words.
- The practice map always shows: "A map of your practice, not a scan of your brain."

## Product rules
- No daily streaks, no resets, no shame copy. Weekly targets and rescue flows.
- The AI coach proposes; the user approves. It never writes journal entries or card answers.
- Keep daily in-app time under 10 minutes. Every list has a "done for today" end state.
- Journals stay on-device unless the user opts in per feature.

## Stack
Expo (React Native, TypeScript), Expo Router, SQLite local-first (Drizzle), Supabase sync for non-journal data (after M4), one server function for LLM calls (P2), `ts-fsrs`, `@shopify/react-native-skia`. Decisions and trade-offs: `docs/DECISIONS.md`.

## Engineering workflow
- Work one milestone slice per session (ENGINEERING_PLAN.md §8). Start by reading the milestone entry and the FRAMEWORK.md sections it names.
- `src/domain/` is pure TypeScript: no React, React Native or Expo imports. Business rules live there and are tested first.
- All date math goes through `src/domain/time` with an injected clock. Logs store `local_date`, `tz` and `logged_at`. Weeks run Monday to Sunday by local date.
- Citations render only through `<StudyBadge id>`. User-facing strings live in `src/copy/`.
- `expo-haptics` is imported only in `src/services/haptics.ts`. No raw colors or font sizes outside `src/theme/`.
- Never put secrets in the app or in git.
- Branches: `m<N>/<slice>`. Conventional Commits. Each PR meets the definition of done in ENGINEERING_PLAN.md §4d.
- Before finishing a session: `pnpm check` passes, and the milestone checklist is updated.
- Any hard-to-reverse choice gets an entry in `docs/DECISIONS.md`. If code must differ from the spec, update FRAMEWORK.md in the same change.

## Expo specifics
- Expo SDK 58. Expo changes between SDKs: check the versioned docs (https://docs.expo.dev/versions/v58.0.0/ and https://docs.expo.dev/llms.txt) instead of relying on memory.
- Add packages with `pnpm expo install <pkg>` so versions match the SDK. Run `pnpm expo-doctor` when dependencies look off.
- Routes live in `src/app/`. Only route files go there; everything else lives elsewhere in `src/`.
- `ios/` and `android/` are generated (Continuous Native Generation) and gitignored. Configure native behavior via `app.json` and config plugins, never by hand.
- Native modules need a development build: `pnpm ios` (runs `expo run:ios`).
- One command checks everything: `pnpm check` (typecheck, lint, format, test).

## Copy style
Plain, short, direct. No em dashes. No hype words (rewire, unlock, supercharge, boost). Mechanism in one line, then the study badge.
