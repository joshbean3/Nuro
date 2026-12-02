# Nuro: Product Brief and State of the Project

Updated: 2026-12-02
Status: pre-build. Spec, research and visual concepts exist. No app code yet.
Sources reviewed: `docs/FRAMEWORK.md` (spec v0.1), `docs/IOS_HABIT_APP_REVIEW.md` (market and retention research), `data/studies.json` (109 studies), `design/concepts` (7 concept boards), and about 1,900 reference screenshots: Oura (679), Open (277), TIDE (257), pillowtalk (148), Fabulous (204), Life Reset (335).

---

## 1. What we are building, in one paragraph

Nuro is an iOS app that trades scrolling for practice. Each day the user does a few small, chosen habits (move, learn, write, read, sleep, stillness, connect), one Hard Thing a few times a week, three curated items (one watch, one read, one listen), and a short spaced-repetition review of what they chose to save. A weekly AI coach looks at the real data and proposes changes the user approves. A practice map, drawn as a growing branch, shows what they have been practicing and lets it fade when they stop. Every science claim on screen points to a study in `data/studies.json`. The whole thing takes under 10 minutes a day and always ends with "done for today."

**Job to be done:** "Help me swap scrolling for practice that makes me sharper, and keep me doing it."

**The one idea the app teaches:** your brain changes with what you repeat, at any age, and effort is the signal. Age changes the dose, not the possibility.

---

## 2. Who it is for and why they would switch

| Segment | Today they use | What they dislike | What Nuro offers |
|---|---|---|---|
| Self-improvers burned out on hardcore apps | Life Reset, 75 Hard clones | Streak resets, "Don't screw it", invented stats | Weekly targets, repair, real citations |
| Habit-app churners | Fabulous, Streaks | Clutter, locked cards, upsell letters | One short Today screen with an end state |
| Reflective users wary of AI | pillowtalk, AI journals | AI writes and diagnoses for them | AI that asks and adjusts, never writes for you |
| Adults 40+ who worry about getting duller | Brain games | Brain games don't transfer [FA22] | Real skills, honest dose-and-age framing [NP05, FA01, NP10] |

Age gate is 18+ at launch.

---

## 3. Product pillars

1. **Practice over content.** The app's job is to send you out to do something. In-app time stays under 10 minutes.
2. **Effort is the signal.** Difficulty is tuned so most attempts succeed but feel hard [NP13, NP27 (animal)].
3. **No shame, ever.** No daily streaks, no reset to zero, no guilt copy. Misses trigger a rescue flow [HB11, HB13, HB14].
4. **Honest science.** One line of mechanism, one study badge, no invented numbers. The map says it is a map, not a brain scan.
5. **The user thinks; the AI adjusts.** The coach proposes, the user approves. It never writes journal entries or card answers [DG07, DG08].
6. **Private by default.** Journals stay on device. LLM processing is opt-in per feature.

---

## 4. The system

### 4a. Daily loop (target: under 3 minutes for the core, under 10 in total)
1. Open Today. See this week's progress and what is left today.
2. Log a rep with one tap (haptic, the branch grows a bud).
3. Optional: the Hard Thing (timer or checklist), 3 Things, 3-minute review.
4. "Done for today." No infinite feed.

### 4b. Weekly loop
- Weekly targets per habit (default to be decided: 4 or 5 of 7, see Section 7).
- Coach form check (about 5 minutes): the week in numbers, 2 to 3 questions, SRBAI for habits that are due [HB03], one proposed change with a reason and study id, then Approve / Edit / Not now.
- Ramp rule: ≥80% completion and SRBAI ≥4, step up. 50 to 79%, hold. Under 50%, shrink or re-anchor. These are design choices to test, not published thresholds.

### 4c. Long loop
- Seed, Building, Automatic stages driven by SRBAI. Graduate at ≥5.5 on 3 checks in a row and 8+ weeks.
- Max 3 habits in Building at once.
- Practice map: grow on reps (hard reps count 2x), fade with a 21-day half-life, floor rises with lifetime reps [NP04, NP08, NP20].

### 4d. Modules
| Module | v1 scope | Evidence anchor |
|---|---|---|
| Habits | 3 areas, 3 habits, if-then anchor, environment step | HB01, HB02, HB03, HB05 |
| Hard Thing | 7 themes, 3x/week default | NP10, NP13, HT02, HT07 |
| 3 Things | Human-curated allowlist, hard cap of 3, save requires "why I saved this" | CU01 |
| Review | FSRS via `ts-fsrs`, retention 0.90, 5 new / 20 reviews a day | SR02, SR03, SR07, SR08 |
| Coach | Weekly form check, rescue flow, proposals only | AD02, AD06, AD07, HB11 |
| Practice map | Skia, fixed layout, grow / fade / floor | NP01, NP04, NP08, VZ02 |

---

## 5. Evidence base audit (`data/studies.json`)

**Shape:** 109 studies across 11 domains. Grades: 35 Strong, 41 Moderate, 18 Preliminary, 8 Contested, 6 Strong null, 1 Historical. Every ID referenced in FRAMEWORK.md exists in the library. Thirty-six library entries are not referenced in the framework. Most are internal guardrails or library-only, which is fine.

**Blocked until verified (`verify: true`):** NP14, NP21, NP26, NP27, HB15, FA27, FA28, DG05, DG06.
- **NP27 matters most.** It is the rats study behind the "hard + success" bars on onboarding screen 6 and behind the ramp rule. Screen 6 cannot ship until its DOI is confirmed.
- **NP21** (6 months of cardio) supports the Move focus area. Confirm the sample size before showing it.
- **HB15** (streaks punish the wrong thing) supports the no-streaks rationale. It is fine as an internal reason, but not on screen until it is verified.

**Animal-study tags needed:** NP01 (rabbit, onboarding screen 2, "connections that fire together"), NP07, NP27, NP28, FA07. FRAMEWORK.md flags NP27 as animal but not NP01. Screen 2 needs the tag.

**Housekeeping:** the `usedIn` screen numbers in `studies.json` follow an older onboarding order. For example, SR02 says `onboarding:14` but FRAMEWORK puts it on screen 15. HB05 says `onboarding:10` but it sits on screen 11. HB01 says `onboarding:6,7` but it is now screen 8. Re-key `usedIn` once the onboarding order is final. Use stable screen slugs instead of numbers.

**Library quality is high.** The nulls and contested findings (FA13 to FA16, FA22, FA25, DG01, NP25/NP26) are recorded and fed into the Never-claim list. That is unusual and a real competitive asset.

---

## 6. Market and reference findings

### 6a. Competitors (Fabulous, Life Reset)
Both apps invent numbers and neither ties a claim to a source:
- Fabulous: "96% of users say Fabulous has changed their lives", "3x as likely to succeed".
- Life Reset: "348% improvement", "Depression -25%, Anxiety -16%", "Chronic Disease Risk -10%".

Life Reset is built on streaks: a "Hard Mode" says "Missed a day = Back to Day 1", and it has XP, levels and ranked seasons. Fabulous gets weekly targets ("3 times this week") and an end state ("You're all done for today!") right. But its Today screen is cluttered with locked cards, and its paywall shows the monthly price bigger than the yearly amount actually billed. Onboarding runs about 26 screens (Fabulous) and about 46 (Life Reset).

**Gaps Nuro can own:** forgiving consistency with repair; per-claim citations; a weekly coach the user approves (neither competitor has one); a short Today with an end state; a map that grows and fades instead of XP.

*Coverage note: the competitor pass read about two-thirds of the contact sheets at thumbnail resolution. Quotes are reliable; screen counts are approximate.*

### 6b. Design references (Oura, Open, TIDE, pillowtalk)
Patterns worth taking, mapped to Nuro screens:

| Nuro screen | Borrow from | Pattern |
|---|---|---|
| Today | Oura 165, Open 041 | One hero element, one sentence of status, one primary action. Stacked cards below are short and end in a terminal card. |
| Practice map | Open 088 to 094 | Thin line-art history with Lifetime / Year / Month zoom, one glowing "now" node, a quiet milestone list below. |
| Practice map, first weeks | Oura 200, 220, 600 | Empty states that name the wait ("Your map fills in after 3 reps"). Never a blank chart. |
| Hard Thing timer | TIDE 041 to 045, Open 156 | Ruler-dial duration, then a near-empty screen with a large mono countdown and one control. |
| Done for today | Open 064 to 066, TIDE 046 | Short pager: what you did, a quote or insight with a study badge, Done. |
| Coach form check | Oura 626 to 657, pillowtalk 130 | Story-style cards with a segmented progress bar, ending in Approve / Not now. Not a chat. |
| Coach settings | Oura 057 to 077 | Tone and timing setup, a Memories list with per-item delete, "the coach can make mistakes." |
| Onboarding | Open 003 to 021, Oura 025 to 043 | One question per screen, a "Why we ask" sheet, "Prefer not to say", a disabled-until-valid arrow. |
| Habit progress rows | Oura 201 to 203 | Thin bar plus a plain word ("On track", "Lighter week"), no red/green judgment. |
| Paywall | Open 032, pillowtalk 017, Oura 018 | "$0 today" clarity, day-by-day trial timeline, billed amount largest, visible close. |

Things every reference app does that Nuro must not: streak counters (Open "0 day streak", TIDE "Streak completed today", Oura crown streaks), social-proof counters ("381 people are here"), weekly prices as the headline, medical-looking charts and units, judgment labels ("Pay attention", "Stressed"), and 8 to 10 stacked cards on a home screen.

### 6c. Business model (from the review doc)
Soft, dismissible paywall at the end of onboarding. 7-day trial, about $49.99/year, $9.99/month, no weekly plan. The free tier keeps the whole habit loop. Plus covers the coach, unlimited review, and map history. North-star metric: Weekly Practicing Users. Activation: 2+ reps on 2 different days within 72 hours, plus an implementation intention set.

---

## 7. Visual direction (from the Nuro concept boards)

**Tokens already in the concepts:**
- Background navy `#1A2230` / `#222A39`, surface `#2A2C3A`, text cream `#EDE6D8`, muted `#C4C8D0`, one accent peach `#E8A77C`.
- Type: Instrument Sans (display and body), JetBrains Mono small caps (labels, counts, study badges), Caveat (handwritten margin notes).
- Motif: thin hand-drawn branches. Open circle = not done, filled cream = done, peach with a halo = now.

**Concepts and how they compare:**

| Concept | Today metaphor | Fit with spec | Notes |
|---|---|---|---|
| Combined (Dendrite + Thread) | Tree with labeled branches, "you" at the root | Strong | Labels and weekly "3 of 5" read clearly. Tabs: today / review / coach / you. |
| Dendrite | Tree, "Day three" counter | Weak | Uses off-spec areas (Rest, Attention, Calm, "nerves · mood"), and "Day three" reads like a day counter. |
| Thread | One winding line through the day | Off-spec | Mood scribble check-in is not in the framework and edges toward mood tracking. Lovely, but it is a different product. |
| 1 Fan with key | Fan of numbered branches plus a legend grid | Medium | Pretty, but the eye has to jump between the numbers and the key. |
| 2 Tiers | Trunk with habits on the left, extras on the right | Medium | Clear grouping, but the Hard Thing at the top competes with the CTA. |
| **3 Stem** | Vertical stem, one row per item, weekly dots on the right | **Strongest** | Scannable, accessible, works at large Dynamic Type, keeps the branch motif. |
| **4 Weekly rows** | One branch per habit with 5 buds for the week | **Strongest for the map** | "One bud per rep, five makes the week" teaches weekly targets without the word streak. |

**Recommendation:** use **Stem** for Today and **Weekly rows** as the week view inside each habit and on the map. Keep the fan/tree for the practice map in You, where it can be expressive. Write the tokens into `theme/tokens.ts` with light-mode values from day one.

---

## 8. Conflicts to resolve before building

**Resolved in FRAMEWORK.md v0.2 (see its Section 0).** All nine took the recommendation below; the name stays an open question.

The framework (v0.1) and the research review (later the same day) disagreed in several places.

| # | Topic | FRAMEWORK.md | Review doc / concepts | Recommendation |
|---|---|---|---|---|
| 1 | Onboarding order | 7 science screens first, plan builder after | 3 evidence cards, first real rep at screen 10, paywall last | Review doc. Doing before reading. |
| 2 | Tabs | Not fixed | Review: Today / Practice / Library / You (coach is a weekly card). Concepts: today / review / coach / you | Review doc's 4 tabs. The coach is weekly, so a tab would sit empty 6 days out of 7. |
| 3 | Default weekly target | 5 of 7 | Review: 4 of 7. Concepts: "of 5" | 4 of 7 for new habits; the ramp rule raises it. |
| 4 | Streak framing | "No daily streaks" | Review: "weeks on target" run, 1 free repair, earn back | Adopt weeks on target with auto-repair. It fits the rule (no daily streak, never shows zero). |
| 5 | Coach priority | v1 must-have, build step 7 | P2, 90 days after launch | Ship a rules-only form check in v1 (ramp rule, no LLM). Add the LLM voice in P2. Keeps the "coach" promise without cost or risk at launch. |
| 6 | Feature reveal | Everything on day 1 | Unlock by tenure (review after first save, coach after week 1, Hard Thing in week 2) | Tenure unlocks. Day 1 should feel like 2 minutes. |
| 7 | Monetization | Not covered | Soft paywall, $49.99/yr, 7-day trial | Add a section to FRAMEWORK. Build RevenueCat in P1, not before TestFlight. |
| 8 | Promise screen copy | n/a | "Train your brain like a muscle" | Check it against Never-claim. Prefer "Practice changes your brain. 10 minutes a day." with [NP04]. |
| 9 | Name | "Nuro" flagged as a brain-claim name | n/a | Run a trademark search and an App Store name check before buying the domain or designing the icon. |

---

## 9. Risks

| Risk | Severity | Mitigation |
|---|---|---|
| Scope: 8 modules for a solo builder | High | Build the core loop first and test it with real users before the coach and the 3 Things pipeline |
| 3 Things needs ongoing human curation | High | Launch with a small hand-picked weekly batch, not a live pipeline |
| Science claims and App Store 1.4.1 / FTC | Medium | Study badge component enforces IDs; lawyer review of onboarding copy; verify-gated studies |
| LLM cost and safety | Medium | Rules-based coach first; one server proxy; crisis-language detection |
| Practice map reads as a measurement | Medium | Permanent caption; no units or axes; illustrative style |
| Repo in iCloud Desktop | Low, but annoying now | Move the project to a non-synced folder (e.g. `~/Developer/Nuro`). iCloud is slowing git badly. |

---

## 10. Recommended next step

**Lock the spec, then build a thin vertical slice of the core loop and put it in front of 10 people.**

Everything in this folder is strong except one thing nobody has tested yet: whether the daily loop (open, log a rep, see the branch grow, done for today) feels good enough to come back to. Duolingo's own lesson is that streaks and coaches amplify a working loop but cannot rescue a weak one. So:

1. **Spec v0.2 (half a session).** Resolve the 9 conflicts in Section 8 and fold the review doc's decisions into FRAMEWORK.md. Re-key `usedIn` in `studies.json`.
2. **Foundation (1 session).** Expo + TypeScript + Expo Router (4 tabs). `theme/tokens.ts` from the concept palette and type. `studies.json` loader with a `<StudyBadge id>` that refuses unverified IDs in production and adds the animal tag automatically. `haptics.ts` event map.
3. **Core loop slice (2 to 3 sessions).** SQLite habits and logs, weekly targets with auto-repair, the Stem Today screen, the one-tap rep with a bud animation, "done for today", and a minimal practice map with grow and fade. Seed one hard-coded plan so onboarding can wait.
4. **TestFlight to 10 people for 2 weeks.** Measure activation (2 reps on 2 days in 72 hours), week-2 return, and minutes per day. Watch 3 people use it live.
5. **Then** onboarding (with the first rep inside it), review, rules-based coach, Hard Thing, 3 Things, paywall. In parallel, verify the 9 flagged studies. NP27 comes first because onboarding depends on it.

What not to do next: build the 16 onboarding screens first. They are the most-specified part of the spec and the least likely to decide whether people stay.
