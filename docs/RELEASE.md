# Nuro: Release Checklist and Known Gaps

Updated: 2026-12-02. State: **first-pass product** (M0 to M10 built and running on the iOS simulator). Not yet on a physical device, TestFlight or the App Store.

## What works end to end
- Onboarding (16 screens): evidence cards with study badges, focus areas, tiny habits, if-then anchor, weekly target commit, first rep, first bud, reminder priming, recall card, trial timeline, soft paywall.
- Today (Stem layout): habits with weekly dots, one-tap log and undo, Back at it, Hard Thing, 3 Things and Review rows, one card at a time (form check, rescue, or earn back), done for today.
- Weekly rules: pro-rated targets, pauses, auto-repair, earn back, weeks on target, lifetime reps, never showing zero.
- Practice map (Skia): grow, 21-day fade, rising floor, Hard Thing reps 2x, same-day links, VoiceOver summary, mandatory caption.
- Library: interest picker, today's 3 (one adjacent pick), save with a one-sentence why, cap of 3, done-for-today.
- Review: FSRS (ts-fsrs, 0.90 retention), type before reveal, daily limits, topic interleaving.
- Coach (rules-based): weekly form check, SRBAI every 2 weeks, ramp proposals with reasons and study badges, approve / edit / not now, graduation, rescue flow.
- Hard Thing: 7 themes, 3x/week, timestamp timer, reflection.
- Settings: daily reminder, haptics, export (JSON via share sheet), delete all data, subscription status, dev tools (clock offset, seed history, Plus toggle).
- Science enforcement: StudyBadge refuses unknown or `verify: true` ids in production, auto animal tag, "Source" for historical citations, chart numbers parsed from `number` fields, copy scanner in CI.

## Quality gates
`pnpm check`: typecheck, lint (architecture rules), Prettier, study library validation, copy rules, 99 Jest tests. CI runs the same on every PR.

## Known gaps (in priority order)
1. **3 Things curator not yet run with a real model call or deployed.** Pipeline, guardrails and live link verification are tested (and exercised against the live web in fixture mode). Needs an Anthropic API key for a live run, then a Supabase project to deploy (docs/BACKEND.md). Add per-device rate limiting and spend alerts before launch.
2. **9 studies still `verify: true`** (NP14, NP21, NP26, NP27, HB15, FA27, FA28, DG05, DG06). NP27 gates the Hard Thing effort bars.
3. **Purchases are stubbed** (DECISIONS 018). Needs App Store Connect products, RevenueCat account and keys, `react-native-purchases`, and a native rebuild.
4. **Form check shows the current week**; it should summarize the last completed week when run early in a week.
5. **Light mode** token values not designed; the app is dark only (`userInterfaceStyle: dark`).
6. **No analytics or crash reporting yet** (PostHog, Sentry need accounts). Needed before the TestFlight checkpoint to measure activation.
7. **No Live Activity** for the Hard Thing timer; no widgets; no review prompt (`expo-store-review`).
8. **Sign in with Apple and sync** not built (local-only by design until after M4; DECISIONS 010).
9. **Journals and LLM coach voice** are P2 by spec.
10. **Not run on a physical iPhone yet**, and no Maestro end-to-end flows yet.

## Before TestFlight (M4 checkpoint)
- [ ] Apple Developer Program enrollment; App Store Connect app record; final bundle id (currently `com.joshbean3.nuro`)
- [ ] Name decision (trademark and App Store search)
- [ ] Curate 2 weekly 3 Things batches
- [ ] Verify NP27 and any other study shown on screen
- [ ] PostHog + Sentry wired, with the journal/answer scrubber tested
- [ ] Run on a physical iPhone; VoiceOver, largest Dynamic Type and Reduce Motion pass
- [ ] `app.config.ts` with dev/preview/production variants; EAS build profiles
- [ ] Privacy manifest review; App Review notes
- [ ] Recruit 10 testers; watch 3 sessions live

## Before public launch
- [ ] RevenueCat products, real paywall purchase, restore, day 5 trial reminder
- [ ] Lawyer review of onboarding copy
- [ ] All on-screen studies verified
- [ ] Review prompt logic, widgets
- [ ] App Store assets
