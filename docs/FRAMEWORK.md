# Nuro (working name): Build Framework v0.2

Updated: 2026-12-02
Study IDs in [brackets] point to `data/studies.json`. Every science claim in the app must carry one.

This is the product spec. Where it conflicts with `docs/IOS_HABIT_APP_REVIEW.md`, this file wins. The review doc remains the reference for the research behind these choices and for the detailed policies this spec adopts by reference (Section 16).

---

## 0. Changes from v0.1

| # | Topic | v0.1 | v0.2 decision | Why |
|---|---|---|---|---|
| 1 | Onboarding | 7 science screens first, plan after | 3 evidence cards, first real rep at screen 10, paywall last (Section 4) | People should do before they read. Value before signup. |
| 2 | Navigation | Not fixed | 4 tabs: Today, Practice, Library, You. Coach is a weekly card on Today, not a tab (Section 4b) | A coach tab would sit empty 6 days a week. |
| 3 | Weekly target | Default 5 of 7 | Default 4 of 7 for new habits; the ramp rule raises it (Section 6) | Hard but achievable from week 1. |
| 4 | Consistency | "No daily streaks" | Weeks on target, auto-repair, earn back, never show zero (Section 6b) | Keeps the retention benefit of a run without daily shame. |
| 5 | Coach | LLM coach in v1 | v1 coach is rules-based (ramp rule + templated reasons). LLM voice in P2 (Section 8) | Keeps the weekly ritual at launch without LLM cost or safety risk. |
| 6 | Feature reveal | Everything on day 1 | Unlock by tenure (Section 4c) | Day 1 should feel like 2 minutes. |
| 7 | Monetization | Not covered | Soft paywall, 7-day trial, Free vs Plus (Section 15) | Needed for launch; designed so the free loop stays complete. |
| 8 | Promise copy | n/a | "Practice changes your brain. 10 minutes a day." [NP04] | Avoids "train your brain like a muscle", which implies brain-game style claims. |
| 9 | Name | Open question | Still open. Trademark and App Store name check before icon, domain or brand work (Section 17) | "Nuro" reads as a brain-claim name. |
| 10 | Animal tags | NP27 only | NP01 also tagged; it now lives on the first-bud screen | NP01 is a rabbit study. |
| 11 | Effort card | Onboarding screen 6 | Moved to the Hard Thing intro (week 2) | Its key study, NP27, is `verify: true`. Moving it unblocks onboarding. |
| 12 | Visual direction | Not covered | Stem layout for Today, weekly-row buds for habits, tokens from the concept boards (Section 12) | From `design/concepts`. |
| 13 | Build order | Onboarding first | Core loop slice first, TestFlight with 10 people, then onboarding (Section 14) | The loop is the untested risk. |

---

## 1. Thesis

Your brain is plastic. It changes with what you repeat, at any age, and the older you get the more deliberate the practice has to be.

Nuro is a daily mental workout built on that one idea. Each day: a few small chosen practices (move, write, read, learn, be still, connect), one Hard Thing a few times a week, three things worth your attention, and a short review of what you learned. A weekly form check adjusts the plan from your real data. A practice map in your profile shows the connections you're building and lets them fade when you stop, the way the research says they do.

Positioning:
- Against anime and 75 Hard apps: no shame, no "back to Day 1," real citations.
- Against AI journaling apps: the AI asks and adjusts. It never thinks or writes for you.
- Job to be done: "Help me swap scrolling for practice that makes me sharper, and keep me doing it."

---

## 2. The plasticity spine

This is the story the whole app tells. Five claims, in order, each with the evidence we're allowed to show.

| # | Claim (user-facing) | Evidence | Grade |
|---|---|---|---|
| 1 | Your brain is plastic: it bends with what you repeat, but not all at once. | William James, 1890 [NP00]; connections strengthen with use [NP01, animal] | H, S |
| 2 | Practice changes structure, and it shows up fast. | Juggling, 3 months [NP04]; new piano skill, 5 days [NP22]; language study, 3 months [NP17]; spatial learning, 2 hours [NP24] | M, M, P, P |
| 3 | It works at any age. Age changes the dose, not the possibility. | Walking grew the hippocampus ~2% in older adults [FA01]; 60-year-old jugglers changed too, just less [NP05]; golf beginners aged 40 to 60 [NP16]; memory training thickened cortex in older adults [NP19]; aging is mostly stiffer connections, not lost neurons [NP15] | S, M, P, P, S |
| 4 | Effort is the signal. Easy repetition doesn't drive change; demand just above your current level does. | Supply-demand mismatch model [NP13]; demanding skills beat staying busy in adults 60 to 90 [NP10]; specific skill learning beat free playing [NP22]; in rats, only hard-but-achievable learning kept new neurons alive [NP27, animal, verify] | M, M, M, S (animal) |
| 5 | Use it or lose it. Gains fade without practice, but the skill mostly stays. | Juggling gains partly reversed [NP04]; expand-then-renormalize model [NP08]; navigation training protection lasted 4 months after training [NP20] | M, M, M |

### The honest version of "it takes more effort when you're older"
- Older brains still change with practice [NP05, NP19, NP20, FA01].
- The changes tend to be smaller and slower [NP05, NP14], and age at which you start matters [NP23, NP12 "age matters"].
- So the lever is dose and challenge: regular, specific, demanding practice held a little above comfort [NP13, NP10].
- Never say "rewire your brain in 30 days" or "grow new brain cells." Human adult neurogenesis is contested [NP25, NP26]. Say "strengthen and reshape connections."

---

## 3. Design principles

### 3a. Plasticity rules mapped to mechanics
Kleim and Jones list ten principles of experience-dependent plasticity [NP12]. Each one becomes a product rule.

| Principle | What it means | Product mechanic |
|---|---|---|
| Use it or lose it | Unused circuits weaken | Practice map buds dim after inactivity (21-day half-life) |
| Use it and improve it | Training strengthens circuits | Every logged rep adds a bud |
| Specificity | You get better at what you practice | Habits are concrete ("read 10 pages on paper"), not vague ("read more") |
| Repetition matters | Change needs many reps | Weekly targets, measured over ~2 months, not 21 days [HB01, HB02] |
| Intensity matters | Dose has to be high enough | Ramp rule steps difficulty up when a habit gets easy |
| Time matters | Some changes come early, others late | Stages: Seed, Building, Automatic; SRBAI check-ins every 2 weeks [HB03] |
| Salience matters | It has to matter to you | User picks focus areas, interests and Hard Thing themes; wanting to do it predicted change [NP18] |
| Age matters | Older brains change less readily | Copy says "your age sets the dose"; coach holds steps longer if completion dips |
| Transference | Gains can spill into related skills | Practice map links areas practiced on the same day |
| Interference | Some practice blocks other learning | Max 3 habits in Building at once |

### 3b. Product principles
1. Replacement over abstinence. Every "less" comes with a "more."
2. One line of mechanism, one named study, no invented numbers.
3. No shame. A miss triggers a rescue, never a reset [HB11, HB13, HB14].
4. Measure automaticity, not just checkmarks [HB03].
5. Hard but achievable. Difficulty targets success most days, not every day [NP13].
6. The app gives back more time than it takes: under 10 minutes of in-app time a day.
7. The AI asks, schedules and adjusts. You do the thinking and writing [DG07, DG08].
8. Honest visuals. The practice map is a metaphor and says so on screen.
9. Do before you read. Every science card follows or sits beside an action, never a wall of them.

---

## 4. Onboarding, navigation and unlocks

### 4a. Onboarding (16 screens, ~4 minutes)

Rules:
- One question or idea per screen. A "Why we ask" sheet and "Prefer not to say" on personal questions.
- Evidence cards: one chart, one line, a badge like `Study · RCT · N = 120 · 2011`. Tap for the full citation, DOI and the other supporting studies. Animal studies show an `Animal study` tag.
- Screens are keyed by slug, not number. `studies.json` `usedIn` uses these slugs.

| # | Slug | Screen | Purpose | Studies |
|---|---|---|---|---|
| 1 | `promise` | "Practice changes your brain. 10 minutes a day." | Hook | NP04 |
| 2 | `age-gate` | 18+ confirmation | Compliance | |
| 3 | `want-back` | "What do you want back?" Chips: focus, reading, sleep, learning something new, time off screens. Line: "Stepping away gives back about an hour a day." | Motivation | DG03 |
| 4 | `evidence-plasticity` | Card 1. James quote, then the juggling line chart: "It grew with practice, and faded without it." Caption: "Your age changes the dose, not the possibility." Tap: taxi trainees, walking +2%, 60-year-old jugglers, golf beginners, memory training, aging research | Trust | NP00, NP04; tap: NP03, FA01, NP05, NP16, NP19, NP20, NP15 |
| 5 | `focus-areas` | Pick 2 to 3 focus areas. Each card: one-line mechanism and badge (Section 5) | Personalize | per area |
| 6 | `tiny-habits` | One tiny starting habit per area (2 minutes or less), from defaults or custom | Ability | |
| 7 | `if-then` | "After I [anchor], I will [tiny action] at [place]." Then one environment action right now (book on pillow, shoes by the door) | Prompt | HB05, HB04 |
| 8 | `evidence-habits` | Card 2. Curve with range band: "About 2 months for most people, anywhere from 4 to 335 days. One missed day doesn't break it. We'll track when it becomes automatic." | Expectations | HB01, HB02 |
| 9 | `weekly-target` | Weekly target per habit, default 4 of 7. Button: "Commit to my week" | Commitment | HB09 |
| 10 | `first-rep` | Do the first rep now: one of the user's tiny habits if it can be done in place, otherwise a 60-second stillness | First rep | |
| 11 | `first-bud` | The first bud appears on the map. Success haptic. Line: "Connections that fire together get stronger." | Reward | NP01 (animal), VZ02 |
| 12 | `notifications` | Priming tied to screen 7's anchor time ("Remind me at 7:30, after coffee?"), then the system prompt. Provisional fallback if skipped | Permission | |
| 13 | `evidence-recall` | Card 3. Testing 61% vs rereading 40% after a week: "Saving isn't learning. Recalling is." | Feature framing | SR02 |
| 14 | `account` | Sign in with Apple, skippable ("Save your progress") | Account | |
| 15 | `trial-timeline` | How the free trial works: today, day 5 reminder, day 7 charge | Trust | |
| 16 | `paywall` | Dismissible, close visible immediately. Then Today | Monetize | |

Moved out of onboarding (to their unlock moment, Section 4c): Hard Thing theme and the effort card, 3 Things interests, coach introduction and journal consent.

### 4b. Navigation

```
Tab bar (5): Today | 3 Things | Habits | Review | You
Today    : weekly progress, today's habits (Stem layout), Today's 3 (accordion), Hard Thing and Review rows,
           coach card on check-in day, "Done for today"
3 Things : Today's 3 on their own page (same accordion and data as on Today), Tune topics, done-for-today
Habits : habit list with weekly progress, add habit, habit detail and edit
Review : today's review queue and session entry, saved items (they become recall cards)
You    : practice map, lifetime reps, weeks on target, settings, subscription
Modals : onboarding, paywall, permission primers, coach form check, rescue flow, review session, save-with-why, Hard Thing
```
Expo Router: `src/app/(tabs)/today.tsx` etc.; modals in `src/app/(modals)/`. (v0.2 change, 2026-12-02: Practice split into Habits and Review; Today's 3 shown both on Today and on their own 3 Things tab; saved items moved to Review.)

### 4c. Unlocks by tenure

| When | Unlocks | First-open step |
|---|---|---|
| Day 1 | Today, habits, practice map | (onboarding) |
| Day 1 | 3 Things | None. Interests are optional and tunable from Today's 3 [CU01] |
| First saved item | Review | One-line intro to type-before-reveal [SR07] |
| End of week 1 | Coach form check | Meet the coach; pick check-in day; journal consent toggles |
| Week 2 | Hard Thing | Effort card (demand line [NP13] + three bars [NP27, animal, ships only once verified]); pick a theme |

Locked items show an empty state that says when they arrive ("Review arrives after your first save"), never a padlock or an upsell. "Unlock" is an internal term; UI copy never uses it.

---

## 5. Focus areas (v1)

| Area | Evidence | Framing | Studies |
|---|---|---|---|
| Move (cardio + strength) | Strong | "The best-supported brain habit we know of." | FA01, FA02, FA03, NP21 (verify) |
| Learn a new skill (instrument, language, drawing, dance, juggling, sport) | Moderate | "Learning something hard is the workout." | NP04, NP05, NP10, NP16, NP17, NP22, NP29 |
| Write | Moderate-small | "Writing in your own words is how you find out what you think." | FA08, FA09, SR07 |
| Read (deep, long-form, paper preferred) | Moderate | "Reading is practice for sustained attention." | FA12 |
| Sleep | Strong | Protect it, don't optimize it. | FA05, FA06 |
| Stillness (meditation, breathwork, boredom) | Moderate for attention | "Practice sitting with your mind." No structure claims. | FA18, FA26, HT07, FA16 |
| Connect | Strong for health | "Talk to one person, for real." | FA04 |

Later or excluded: Nature (v2, as a Move variant) [FA19, FA20]. Nutrition (no claims) [FA23]. Brain games (excluded) [FA22]. Cold plunges (Hard Thing only, no focus claims) [FA25]. Mood tracking (excluded from v1; too close to clinical framing).

---

## 6. Habit engine

### 6a. Habits
Start:
- Tiny version (2 minutes or less), if-then anchor, one environment action.
- Weekly target, default 4 of 7. No daily streaks [HB09, HB15].
- Max 3 habits in Building at once.

Measure:
- Completion daily (one tap).
- Difficulty and enjoyment, 1 to 5, optional.
- SRBAI (4 items, 1 to 7) every 2 weeks per habit [HB03].

Ramp rule (weekly, run by the coach as a proposal):
- Completion ≥ 80% over 14 days and SRBAI mean ≥ 4: propose one step up (more time, harder version, or a higher weekly target, up to 6 of 7).
- Completion 50% to 79%: hold. Ask what got in the way.
- Completion < 50%: propose shrinking or re-anchoring.
- If difficulty ratings sit at 1 to 2 for two weeks, propose a step up even if SRBAI is low.
- These thresholds are design choices to A/B test, not published cutoffs.

Graduate:
- SRBAI ≥ 5.5 on 3 check-ins in a row and at least 8 weeks: move to Automatic. Lighter tracking. Frees a Building slot.

### 6b. Weeks on target (the run)
- Weeks run Monday to Sunday in the user's local time zone.
- A week counts as **on target** if the user meets their weekly target on at least 2 habits (or on every habit, if they have fewer than 2).
- **Auto-repair:** once per week, if a habit ends the week one rep short, it is covered automatically and shown as "Covered: rest day." No action, no cost.
- **Earn back:** after a missed week, 3 reps within the first 72 hours of the next week restore the run. Free.
- **Never show zero.** Today and You show "lifetime reps" (only goes up) and, when it is 1 or more, "weeks on target." A broken run is never displayed as a loss.
- Copy: "Week 6 on target." Never "streak."

### 6c. Lapses
- 2+ consecutive scheduled misses on a habit: rescue flow (Section 8), never a reset.
- Copy: "Missing happens. Want to shrink it for a week or move the anchor?"

---

## 7. 1 Hard Thing

Unlocks in week 2 (Section 4c). Frame it as desirable difficulty: effortful, chosen, achievable [HT05, NP13]. Willpower is not a tank that empties [HT02]. Don't sell mindset [HT03]; show reps.

Themes:
- Stillness: 10 minutes alone with your thoughts, no phone [HT07].
- Long Read: 30 minutes of one long piece.
- Write It Out: 15 minutes, one question, no editing [FA09].
- Learn a Rep: one practice block of your new skill [NP10].
- Ask a Hard Question: one real conversation you've been avoiding.
- Offline Block: 2 hours with no feeds [DG02, DG03].
- Physical Edge: user-defined, with safety copy.

Rules:
- Default 3 times a week; user can raise to daily.
- Missing one is data, not failure.
- The coach adjusts size so most attempts succeed.
- Timed themes use a full-screen timer: one large countdown, one control, nothing else. A Live Activity shows it on the lock screen.
- Hard Thing reps count 2x on the practice map.

---

## 8. The coach

Role: a calm trainer who adjusts the program. Warm, curious, brief, a little dry. Never hype, never guilt.

### 8a. v1: rules-based (no LLM)
- Weekly form check is a short sequence of full-screen cards with a segmented progress bar:
  1. The week: completions per habit, weeks on target, review accuracy.
  2. One or two fixed questions answered with chips ("What got in the way?": time, energy, forgot, too hard, too easy, other).
  3. SRBAI for habits that are due.
  4. Proposals from the ramp rule (Section 6a), each with a templated one-line reason and a study ID.
  5. Approve / Edit / Not now per proposal. Set next week.
- Rescue flow: shrink it, move the anchor, or pause it for a week. Reward the return rep ("Back at it") [HB11]. Suggest a fresh start when one is near (Monday, 1st of the month) [HB07].
- All copy comes from a reviewed template pool. Every template that makes a claim carries a study ID.

### 8b. P2: LLM voice (after launch)
- The LLM rewrites the questions and reasons in the coach's voice and can ask one free-text follow-up. The proposal logic stays rule-based.
- Inputs: completions, timestamps, SRBAI scores, difficulty and enjoyment ratings, saved items, review performance, journal text only if opted in.
- One server function proxies all calls. Prompts are versioned. Cost is logged per check.
- Coach settings: tone, check-in day, a Memories list with per-item delete, and the line "The coach can make mistakes."

### 8c. Guardrails (both versions)
- Can change, always as a proposal: habit size (one step), anchor, time, swap within an area, weekly target, Hard Thing size and frequency, review limits, 3 Things topic weights.
- No medical or diagnostic statements. Detect crisis language and show resources.
- Any science claim cites a study ID from the library, or says "I'm not sure."
- Disagree when the data contradicts the user's plan [AD07].
- Never write journal entries or card answers for the user.
- User override always wins.
- System prompt (P2) includes the plasticity spine (Section 2) and the Never-claim list (Section 13).

---

## 9. 3 Things (curated daily feed)

Available from day 1. Format: one **video** (YouTube), one **newsletter post** (Substack), one **article**. Hard cap of 3. A "done for today" end state. (v0.2 change: was watch / read / listen from a human-picked batch, arriving on day 2.)

How a day's 3 are chosen:
1. When the app opens and today's 3 are not cached yet, it asks the curation function (`server/curation`, deployed as one server function). The Claude API key lives only on the server.
2. The function asks Claude (`claude-opus-5-5`, web search) to research the best current options for the user's interests across YouTube, Substack and the open web, and to return 3 candidates per kind through a strict `submit_picks` tool.
3. **Free and fully accessible first.** No paywall, no login wall, no metered "free articles left" sites. Known hard-paywall domains are blocked at the search level.
4. **Guardrails, in layers:**
   - Prompt rules: safe and non-harmful (no sexual content, gore, hate, self-harm, extremism, scams, gambling, medical or disease claims, outrage bait), substantive, from credible creators, evergreen, worth a reader's time.
   - Search-level domain blocklist (paywalls and low-quality feeds).
   - Server validation: https only, kind must match the host (video on YouTube, newsletter on Substack, article elsewhere), unsafe-term screen on titles and descriptions, length limits (video 30 min or less, reading 25 min or less).
   - Live verification: every link is opened by the server. YouTube videos must resolve through oEmbed (exists, public, embeddable). Pages must load (HTTP 200, HTML) with no paywall markers. Anything that fails is dropped; the best surviving candidate per kind wins.
5. Results are cached per day and interest set on the server and per day on the device, so reopening the app the same day shows the same 3 and costs nothing.
6. If the function is unreachable or a kind has no verified candidate, that slot falls back to the bundled sample batch, clearly labeled.
7. AI writes only the one-line "why this for you". It never writes or summarizes the content itself. No AI-written articles.

Interests: the 3 work without any picks (broad defaults). The Today's 3 section offers "Tune topics" to set interests at any time.

Display: on Today and on the 3 Things tab (same component and data), as an accordion of three compact boxes so all three are visible at once (kind, title, source, length, done mark). Tapping one expands it to the full thing: the video plays inline (YouTube embed); newsletter and article expand to the publication, title, description and image, with Read opening the in-app reader (no leaving the app). One box open at a time.

Always: saving an item requires one sentence, "why I saved this," which becomes a review card.

---

## 10. Review (spaced repetition)

Unlocks on the first saved item.
- Cards: your "why I saved this" lines, your own takeaways from 3 Things, form-check insights you choose to keep, onboarding mechanism one-liners.
- Format: question first; type or say an answer before reveal [SR07].
- Scheduler: FSRS via `ts-fsrs`, target retention 0.90 [SR08].
- Limits: 5 new and 20 reviews a day, about 3 minutes. Mix topics [SR06].
- Grades: Again / Hard / Good / Easy.

---

## 11. Practice map (You tab)

Permanent caption: "A map of your practice, not a scan of your brain."

Data:
- Branches: focus areas (Move, Learn, Write, Read, Sleep, Stillness, Connect) plus sub-branches per habit or skill.
- Buds: one per rep. Hard Thing reps count 2x.
- Links: formed when two areas are practiced on the same day, or a review card is tagged to two areas.

Rules (each tied to a plasticity principle):
- Grow: branch strength += 1 per rep, capped daily. Link weight += 1 per co-occurrence. (Use it and improve it [NP01, NP12])
- Fade: exponential decay, 21-day half-life on glow. (Use it or lose it [NP04])
- Floor: a minimum brightness that rises with lifetime reps, so long-practiced areas dim but never vanish. (Skill stays as volume settles [NP08, NP20])
- Hard reps count 2x. (Effort is the signal [NP13])
- Start with the onboarding branches drawn and the first bud lit [VZ02].

Views:
- Week (default): weekly rows, one bud per rep, target buds outlined.
- Month and Lifetime: the full tree, zoomed out, with a short milestone list beneath (weeks 1, 4, 12, 26, 52; first SRBAI ≥ 4).
- Empty and early states name the wait ("Your map fills in after 3 reps"). Never a blank chart.

Animation:
- A pulse travels the branch when a rep is logged.
- Dormant branches desaturate.
- A Seed → Building → Automatic ring around each branch tip reflects SRBAI.
- Reduce Motion: opacity fades only.

No units, axes or anatomical imagery anywhere on the map (Apple 1.4.1).

Tech: `@shopify/react-native-skia` with a fixed layout in v1 (force layout later).

---

## 12. Visual and interaction system

Source: `design/concepts`. Detailed rules for type scale, spacing, motion and haptics live in the review doc (Sections 10 to 12) and are adopted here.

Tokens (dark values from the concepts; light values to be designed before TestFlight):

| Token | Dark |
|---|---|
| `bg` | `#1A2230` |
| `bgRaised` | `#222A39` |
| `surface` | `#2A2C3A` |
| `text` | `#EDE6D8` |
| `textMuted` | `#C4C8D0` |
| `accentGlow` | `#E8A77C` |

Type:
- Instrument Sans: display and body, mapped to iOS text styles with Dynamic Type on.
- JetBrains Mono, small caps and tracked: labels, counts, study badges.
- Caveat: handwritten margin notes, at most one per screen, never for essential information.

Motif: thin hand-drawn branches. Open circle = not done. Filled cream = done. Peach with a halo = now or next. One accent color only; never red for a missed day.

Layouts (chosen from the concept boards):
- **Today: Stem.** A vertical stem with one row per item (habits, Hard Thing, 3 Things, Review). Weekly target dots on the right of each habit row. One primary action, pinned bottom, for the next undone item; it becomes "Done for today."
- **Habit rows and the map's week view: Weekly rows.** One branch per habit with a bud per rep. Copy: "One bud per rep."
- **Practice map (Month and Lifetime): Fan/tree.** The expressive view lives here, not on Today.

Not adopted: Dendrite's area names (Rest, Attention, Calm) and "Day three" counter; Thread's mood scribble check-in.

---

## 13. Claims rules

Safe pattern: "Research on habits shows…" + named study; "In this study of 120 older adults…"; "practice is linked to…"

Never claim:
- "Rewire your brain in X days" / "grow new brain cells" [NP26]
- "Train your brain" in any brain-game sense [FA22]
- "21 days to form a habit" [HB02]
- Goldfish attention stat (no source; use [DG06] instead, once verified)
- Left brain / right brain; "we use 10% of our brain"
- Brain games make you smarter [FA22]
- Dopamine detox "resets" your brain
- Mozart / music raises IQ [FA15]
- Phone on the desk drains your brain [DG01]
- One story makes you more empathetic [FA13]
- Bilinguals have better executive function [FA14]
- Meditation grows gray matter [FA16]
- Cold plunges boost focus [FA25]
- Sleep power-washes your brain [FA07]
- Longhand notes make you learn more [FA11]
- Any invented percentage ("348% improvement," "+15% Focus")
- Disease words: ADHD, dementia, Alzheimer's, depression treatment

Enforcement in code:
- `<StudyBadge id>` is the only way to render a citation. In production builds it throws on unknown IDs and on `verify: true` studies; in dev it renders a red "UNVERIFIED" badge.
- The badge adds the `Animal study` tag automatically when the study type is an animal study.
- Displayed numbers come from the study's `number` field, never from copy strings.

Regulatory notes (not legal advice; get a lawyer to review onboarding copy):
- FDA General Wellness guidance (Jan 6, 2026) allows claims like "improve concentration" and "enhance learning capacity" without disease references.
- FTC expects randomized human trials for health claims; Lumosity paid $2M in 2016.
- Apple guideline 1.4.1: the practice map must never look like a measurement.
- Age gate 18+ at launch.
- Journals on-device by default; LLM processing opt-in per feature; strip names before sending.

---

## 14. MVP and build order

v1 must-haves (public launch):
- Onboarding (16 screens, Section 4a) with tenure unlocks (Section 4c)
- 3 focus areas, 3 habits, Today (Stem), weeks on target with auto-repair and earn back
- Practice map with grow, fade and floor
- Rules-based coach form check with approve/edit proposals; rescue flow
- Hard Thing (3x/week default)
- 3 Things researched daily by the curation function, with guardrails and verification (§9)
- Save-with-why → FSRS review
- Soft paywall, trial timeline, Plus entitlements

P2 (first 90 days after launch): LLM coach voice, widgets and "Log a rep" App Intent, contextual HealthKit, notification template rotation, paywall experiments, opt-in practice buddy.

Later: user-added sources, voice journaling, Android, outcome self-tests.

Build order for Claude Code (one milestone at a time):
1. **Foundation.** Expo + TypeScript + Expo Router (4 tabs + modal stack), `theme/tokens.ts`, fonts, `studies.json` loader, `<StudyBadge id>` with the enforcement rules in Section 13, `haptics.ts` event map. (~1 session)
2. **Core loop slice.** SQLite `Habit`, `HabitLog`, `WeekRecord`; weekly targets, auto-repair, earn back, lifetime reps (unit tests for week boundaries and time zones); Today (Stem) with one-tap logging and "Done for today"; a seeded plan instead of onboarding. (~2 sessions)
3. **Practice map v1.** Week view (weekly rows) and tree view, grow / fade / floor, Reduce Motion variant. (~2 sessions)
4. **TestFlight checkpoint.** 10 people, 2 weeks. Measure activation, week-2 return, minutes per day. Watch 3 people use it. Fix the loop before continuing.
5. **Onboarding.** Screens 1 to 16 with evidence cards, first rep and first bud, notification priming. (~2 sessions)
6. **Library + review.** 3 Things weekly batch, save-with-why, FSRS review. (~2 sessions)
7. **Coach v1 + rescue.** Rules-based form check, proposals, SRBAI, rescue flow. (~2 sessions)
8. **Hard Thing.** Themes, timer, Live Activity, effort card (once NP27 is verified). (~1 session)
9. **Monetization.** RevenueCat, paywall, trial timeline, day 5 reminder, restore. (~1 session)
10. **Launch prep.** PostHog events, privacy manifest, account deletion, review prompt logic, App Review notes.

Running in parallel from now: verify all `verify: true` studies, NP27 first.

---

## 15. Monetization

Model: soft (dismissible) paywall. The free tier delivers the whole habit loop so retention data stays honest.

| Free forever | Nuro Plus |
|---|---|
| Up to 3 habits, weekly targets, SRBAI check-ins | Weekly coach form check and proposals |
| Weeks on target, auto-repair, earn back | Unlimited saved items and review (free: 30 active cards) |
| Daily 3 Things | Practice map history (Month and Lifetime views), automaticity trends |
| Practice map (Week view) | Hard Thing program library and custom schedules |
| Rescue flow, widgets, reminders | Themes and app icons |

- Starting prices (to test): $49.99/year with a 7-day free trial, $9.99/month with no trial. No weekly plan.
- The billed amount is always the largest price on screen. No trial toggles.
- Placements: end of onboarding; when the first form check is ready (with a real preview of one insight); at the review card cap. At most one unsolicited paywall per 7 days, never within 24 hours of a missed target.
- Our own day 5 trial reminder (push and email) with a cancel deep link.
- Tooling: `react-native-purchases` and `react-native-purchases-ui` (RevenueCat).

Note: the rescue flow stays free. Never put the way back behind a paywall.

---

## 16. Policies adopted from the review doc

These sections of `docs/IOS_HABIT_APP_REVIEW.md` are part of this spec:
- Section 7: pop-up and interruption policy
- Section 8: notification schedule and caps (1 cue a day, 8 a week, inactivity taper)
- Section 10: layout, type, color, motion and empty-state rules
- Section 11: haptics map and budget
- Section 12: brand and token skeleton
- Section 14: north star (Weekly Practicing Users), activation definition, core events
- Section 16: do-not-do list

Where the review doc says "weekly streak," read "weeks on target" (Section 6b). Where it lists the coach as P2, read Section 8: rules-based coach in v1, LLM voice in P2.

---

## 17. Data model and stack

Entities:
- `User` (tz, created_at, plus_entitlement)
- `FocusArea`
- `Habit` (id, area_id, tiny_version, anchor, location, weekly_target, stage, created_at, paused_until)
- `HabitLog` (habit_id, date, done, difficulty, enjoyment)
- `WeekRecord` (week_start, on_target, repaired_habit_ids, earned_back)
- `AutomaticityCheck` (habit_id, date, srbai_1..4, mean)
- `HardThing` (theme, date, description, done, reflection)
- `FeedItem` (url, source, evidence_type, topic, why_for_you)
- `SavedItem` (feed_item_id, why_saved)
- `Card` (source_type, prompt, answer, area_tags, fsrs_state)
- `ReviewLog`
- `JournalEntry` (on-device, encrypted, llm_consent)
- `CoachProposal` (change_json, rationale, study_ids, status)
- `Unlock` (feature, unlocked_at)
- `Study` (loaded from `data/studies.json`)
- `MapBranch`, `MapLink` (weight, last_activity, floor)

Stack (solo builder):
- Expo (React Native + TypeScript), iOS first. Expo Router.
- Local-first SQLite (`expo-sqlite`) for logs and journals. Today renders from local data first.
- Supabase (Postgres + auth) to sync non-journal data.
- One server function proxies all LLM calls (P2): key never ships in the app, prompts are versioned.
- `ts-fsrs` for review scheduling.
- `@shopify/react-native-skia` for the practice map. Reanimated for motion.
- `expo-haptics` via one `haptics.ts` module; `expo-notifications`.
- RevenueCat for subscriptions. PostHog for events.
- `data/studies.json` ships in the repo so onboarding, cards and the coach cite the same IDs.

---

## 18. Open questions

- Name: "Nuro" sits close to "Neuro-," which reads as a brain-claim name. Check trademarks and the App Store, and consider alternatives (Long Form, Groundwork, Slow Reps, Tend, Kiln). Decide before icon, domain or brand work.
- Does SRBAI-based ramping beat calendar ramping? A/B test it.
- Daily time budget: 10 minutes or less?
- Hard Thing: daily or 3x/week by default?
- Weekly target default: does 4 of 7 hold up in the TestFlight checkpoint?
- Should older users see different default doses? Test after launch; don't segment at v1.
- Light mode values for the token set.
