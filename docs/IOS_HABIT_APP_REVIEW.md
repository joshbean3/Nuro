# Nuro Build Reference: How the Top Habit-Forming iOS Apps Actually Work (December 2026)

The top habit apps do not win on features. They win by making one daily action very easy, making progress visible and painful to lose (with a forgiving way back), sending few notifications that are carefully timed, and charging for depth instead of the core habit. Nuro's existing principles (weekly targets, repairs, no Day 1 resets, under 10 minutes a day) already match what the evidence supports. The biggest risks are elsewhere: a 16-screen onboarding that teaches before it lets people *do* anything, and a paywall and AI coach that could pull attention away from the one loop that has to work first.

## TL;DR

- **Build one loop and keep it short.** Duolingo's own data says retention of current users (CURR) mattered 5x more than any other lever. A 7-day streak is the point where the habit locks in. Jackson Shuttleworth, Duolingo's Group PM for Retention, told Lenny's Podcast the team ran over 600 streak experiments in four years ("so every other day") and learned that streaks amplify a good product but cannot rescue a weak one. For Nuro: Today screen, one rep, a "done for today" state, then a weekly streak with repair.
- **Use a forgiving streak, not a rigid one.** In Silverman & Barasch (2023), a visibly broken streak lowered the chance people kept going. The drop was bigger when people blamed themselves and smaller when they could repair the streak. Duolingo's own tests point the same way: freezes, the Weekend Amulet and Earn Back all raised retention. Nuro should count consecutive *weeks* on target, give one free repair per week, offer free "earn back", and never show a reset to zero.
- **Monetize Health & Fitness style: soft onboarding paywall, 7-day trial, annual plan around $39.99 to $49.99.** RevenueCat's 2026 data across 115,000 apps: Health & Fitness median trial-to-paid is 37.7%, 82.1% of trials start on Day 0, and 5 to 9 day trials convert best in this category. Keep the habit loop, check-ins and the daily 3 Things free. Charge for the AI coach, unlimited review and deep insights, because those carry real cost and depth.

---

## 1. Executive summary

**What the leaders share** (hard data unless marked):

1. **One metric, one loop.** Duolingo rebuilt its growth around Current User Retention Rate (CURR). Jorge Mazal reported CURR had "5 times the impact of the second-best metric" on DAU, and raising CURR by 21% helped grow DAU 4.5x. Q3 2026: 64.9M DAU (+29% YoY), 153.1M MAU, which is a DAU/MAU of about 42%, up from about 37% a year earlier.
2. **Streaks plus forgiveness.** Duolingo's 10-K says about 43M DAUs had a 7+ day streak and about 15M had a 365+ day streak at end of 2025. The forgiveness tools are what make that safe: allowing two equipped freezes *raised* daily active learners by 0.38% (relative), and the Weekend Amulet made learners 4% more likely to return a week later.
3. **Few, smart notifications.** Duolingo's notification bandit (Yancey & Settles, KDD 2020) raised DAU 0.5% and new-user D1 retention 2.2% by rotating copy and resting templates that wear out. Under Mazal, the team "could not increase the quantity of notifications without strong justification and CEO approval."
4. **Celebration that is earned.** The streak milestone animation raised the share of new learners still active at day 7 by 1.7%.
5. **Monetization follows retention.** Duolingo calls teaching better "the most durable way to grow" subscriptions. In November 2026 it shut down its premium AI tier (Max) and folded AI Video Call into Super once AI unit costs fell.
6. **Gentle can win.** Gentler Streak won the 2024 Apple Design Award for Social Impact by tracking rest days and comparing users to their own history, not to other people. Finch built a top-grossing self-care app with no punishment for missed days. Its revenue figures are third-party estimates.

**What Nuro should change:**
- Move the first real rep into onboarding, before notifications, account and paywall.
- Cut onboarding science to three short "evidence cards". Put the citations behind a tap.
- Use 4 tabs (Today, Practice, Library, You). The Coach is not a tab; it is a weekly card on Today.
- Send at most 1 push per day by default, stop after 7 inactive days, then send a short re-engagement taper.
- Make the soft paywall the last onboarding screen, with a "how your trial works" timeline. Add contextual paywalls at the first coach form check and at the review cap.

---

## 2. Benchmark table

Labels: **[Data]** = company filing, peer-reviewed study or large vendor dataset. **[Vendor]** = vendor or aggregator data, so treat it as directional. **[Est.]** = third-party estimate. **[2nd]** = only found secondhand.

| Metric | Number | Source, year | Type |
|---|---|---|---|
| Duolingo DAU, Q3 2026 | 64.9M (+29% YoY) | Duolingo Q3 2026 shareholder letter, Nov 2026 | Data |
| Duolingo MAU, Q3 2026 | 153.1M (+13%) | Same | Data |
| Duolingo DAU/MAU | ~42% Q3 2026 vs ~37% Q3 2025 (calculated); 34.7% Q4 2024 | Q3 2026 letter; Q4 2024 letter | Data |
| Duolingo paid subscribers | 13.1M (+14%) | Q3 2026 letter | Data |
| Users with 7+ / 365+ day streaks | ~43M / ~15M DAUs | Duolingo FY2025 10-K, Feb 2026 | Data |
| Streak Revival event | 15.4M learners revived streaks, ~8M had no active streak | Duolingo Q2 2026 letter | Data |
| CURR impact | 5x the next-best metric; CURR +21% led to DAU 4.5x | Mazal, Lenny's Newsletter, Feb 2023 | Data (self-reported) |
| Leaderboards launch | Learning time +17%; highly engaged learners tripled | Mazal, 2023 | Data (self-reported) |
| Two equipped streak freezes | +0.38% daily active learners (relative) | Duolingo blog, Jan 2022 | Data |
| Streak milestone animation | +1.7% new-learner D7 retention | Duolingo blog, Jan 2022 | Data |
| 7-day streak effect | 3.6x more likely to complete course | Duolingo blog, Jan 2022 | Data |
| Separating daily goal from streak | +3.3% D14 retention, +1% daily active learners | Duolingo blog "Improving the streak" | Data |
| Weekend Amulet | 4% more likely to return a week later; 5% less likely to lose streak | Duolingo blog, May 2017 | Data |
| Notification bandit | DAU +0.5%, lessons +0.4%, new-user D1 +2.2%, new-user D7 +2.0% | Yancey & Settles, KDD 2020 | Data |
| Reminder timing | Next-day reminder 23.5h after first practice that day "always a winner" | Jackson Shuttleworth (Duolingo), Sub Club podcast | 2nd / Expert |
| Broken streak effect | Intact > broken; worse when self-attributed; repair softens it | Silverman & Barasch, J. Consumer Research, 2023 | Data |
| H&F trial-to-paid, median | 37.7% (top quartile >51.4%) | RevenueCat SOSA 2026 | Data (vendor, 115k apps) |
| H&F download-to-trial | 6.9% median | RevenueCat SOSA 2026 | Data (vendor) |
| Trials started on Day 0 (H&F) | 82.1% | RevenueCat SOSA 2026 | Data (vendor) |
| H&F download-to-paid (35 days) | 2.9% median, top quartile >6.2% | RevenueCat SOSA 2026 | Data (vendor) |
| Hard paywall vs freemium download-to-paid | 10.7% vs 2.1% (D35) | RevenueCat SOSA 2026 | Data (vendor) |
| Trial length, all categories | 25.5% (≤4 days), 37.4% (5 to 9), 42.5% (17 to 32) median conversion | RevenueCat SOSA 2026 | Data (vendor) |
| Trial length, H&F | 46.8% (5 to 9 days) vs 40.4% (10 to 16 days) | RevenueCat trial-length analysis, 2026 | Data (vendor) |
| Median prices | H&F $9.99/mo, ~$39.94/yr; Education $44.99/yr | RevenueCat SOSA 2026 | Data (vendor) |
| H&F revenue per install | $0.48 at D14; $0.66 at D60 | RevenueCat SOSA 2026 | Data (vendor) |
| AI apps | 41% more revenue per payer, churn 30% faster | RevenueCat SOSA 2026 | Data (vendor) |
| iOS push opt-in, median | 48.85% (2025 data) | Airship benchmarks 2026 | Vendor |
| Opt-in lift from onboarding campaigns | Up to 40% above category average | Airship 2025 | Vendor |
| iOS median push direct-open rate | Fell 13.71% YoY | Airship 2026 | Vendor |
| iOS retention, all apps | D1 23.9%, D7 8.3%, D30 3.7% | AppsFlyer (Q3 2024 data, via aggregators) | Vendor / 2nd |
| D30 retention, iOS | H&F 3.9%, Education 2.7% | AppsFlyer via Braze | Vendor / 2nd |
| Onboarding length | Average 25 screens (1,460 flows); Noom up to 113 | Mobbin study; RevenueCat Noom teardown | Vendor |
| Review prompt cap | 3 per 365 days per user | Apple Developer docs | Data |
| Finch revenue (iOS) | ~$2M/month, ~400k downloads/month | Sensor Tower estimate | Est. |

**How to read this:** Category retention benchmarks disagree by 2x or more depending on the vendor. Use them as a floor, not a target. A habit app that is working should beat a 4% D30 by a wide margin. Aim for D30 above 15% among activated users.

---

## 3. App selection (why these apps)

| App | Why it is instructive for Nuro |
|---|---|
| **Duolingo** (primary) | Best-documented retention engine in consumer apps: public filings, research papers, and over 600 streak experiments in four years (Shuttleworth, Lenny's Podcast). |
| **Gentler Streak** (ADA 2024 Social Impact) | Proves a "no shame" streak can win Apple's top design award: rest days, comparison only to yourself, a cut from 4 tabs to 3. |
| **Finch** | No-punishment self-care with a companion character; top-grossing Health & Fitness app per third-party estimates. |
| **Noom** | The case for (and against) long quiz onboarding and commitment-building before the paywall. |
| **Headspace / Calm** | Daily content rituals, illustration-led brand systems, limited content as daily value. |
| **Apple Fitness rings** | The canonical progress visualization; closing a ring is a clear, bounded daily goal. |
| **Strava** | Social accountability among friends without global leaderboards for beginners. |
| **Opal / one sec** | Nuro's users already know these; Screen Time permission flows and "friction as feature". |

Not studied in depth: BeReal (one prompt a day, but social-first) and Oura/Whoop (hardware-dependent).

---

## 4. Product architecture and the core loop

**What the leaders do**
- **One daily unit.** Duolingo's streak got more effective when it was simplified to "one lesson a day". Tying it to XP confused users (Shuttleworth, Lenny's Podcast). The 3.3% D14 gain came from separating the daily goal from the streak.
- **Hook model as a checklist, not a target** [Expert]. Nir Eyal's trigger, action, variable reward and investment is useful for spotting a missing step. The critique also holds: variable rewards copied from slot machines turn habit apps into compulsion apps. BJ Fogg's Tiny Habits (behavior needs motivation, ability and a prompt at the same moment; start tiny; celebrate right away) suits a wellbeing product better.
- **Short sessions with a clear end.** Apple's rings and Duolingo lessons both have a visible finish line. Nuro's "done for today" fits this.
- **Feature restraint.** Duolingo organizes teams around metrics, not features, to avoid feature creep. Gentler Streak's redesign removed a tab.

**Nuro's loop**

| Hook step | Nuro implementation |
|---|---|
| Trigger | The user's own implementation intention ("After coffee, I read 10 pages") sent as one notification at that time; widget on home or lock screen. |
| Action | Open Today, then one tap to log a rep. Optional 3-tap SRBAI check (rotated, not every day). |
| Reward | Immediate: haptic, glowing node on the practice map, weekly ring fills. Variable: novelty from the daily 3 Things, not random prizes. |
| Investment | Saved learnings (feed FSRS review), weekly coach approvals, a map that holds its history. |

> **Recommendation for Nuro**
> - Daily loop under 3 minutes for the core action. Review and 3 Things bring the total to under 10.
> - Unlock features by tenure, not all on day 1. Days 1 to 3: Today plus habits. After the first saved learning: Review. After the first full week: Coach form check. Week 2: Hard Thing. Hide each with an empty state that says when it arrives.
> - One primary action per screen, always bottom-anchored.

---

## 5. Onboarding

**What the evidence says**
- **Value before signup.** Duolingo puts a real lesson first and asks for an account after it. This is called "gradual engagement", and Duolingo's tests favored delayed signup. Apple's HIG also tells developers to get people to content fast and delay sign-in.
- **Commitment copy works.** Changing "Continue" to "Commit to my goal" "significantly increased retention" (Shuttleworth). Letting users choose their own streak goal also raised retention.
- **Long quizzes convert, but only for some products.** Noom runs up to 113 screens over 10 to 15 minutes. The average app in Mobbin's 1,460-flow study runs 25. Long flows work when each question visibly changes the plan. They backfire when length exists only to create sunk cost, which raises refund requests and erodes trust [Expert]. Noom also uses a paywall countdown timer, which Nuro should not copy (see Section 16).
- **The first week decides.** Duolingo found retention is most fragile in the first 7 days, and a 7-day streak is where loss aversion sets in.
- **Notification permission.** The iOS median opt-in is about 49%. Education apps reach up to 88.7% at the 90th percentile. A priming screen tied to the user's own plan ("Remind me at 7:30 after coffee?") before the system prompt is standard practice. Airship reports apps with onboarding campaigns reach opt-in up to 40% above their category average.

**Risks in Nuro's current plan.** Sixteen science-first screens front-load reading before doing. The citations are good for trust and for Apple 1.4.1, but they belong on 3 cards with tap-to-expand sources, not 7 lecture screens.

> **Recommendation for Nuro: revised 16-screen order**
>
> | # | Screen | Purpose |
> |---|---|---|
> | 1 | Promise: "Train your brain like a muscle. 10 minutes a day." | Hook |
> | 2 | 18+ age gate (date of birth or confirmation) | Compliance |
> | 3 | "What do you want back?" (focus, attention, sleep, learning) | Motivation |
> | 4 | Evidence card 1: plasticity (James 1890, juggling gray matter, taxi drivers), with sources behind a tap | Trust |
> | 5 | Pick focus areas (max 3 highlighted) | Personalize |
> | 6 | Pick 2 habits from tiny defaults ("2-minute walk", "1 page") | Ability |
> | 7 | Implementation intention: "After [cue], I will [habit] at [place]" | Prompt |
> | 8 | Evidence card 2: habits take time (Lally curve, wide range) plus implementation intentions | Expectation-setting |
> | 9 | Weekly target per habit (default 4 of 7), button "Commit to my week" | Commitment |
> | 10 | **Do the first rep now** (60-second stillness, or read today's first 3 Things item) | Aha moment |
> | 11 | Celebration: first node lights on the practice map, success haptic | Reward |
> | 12 | Notification priming tied to screen 7's time, then the system prompt | Permission |
> | 13 | Evidence card 3: retrieval practice, and why Review exists | Feature framing |
> | 14 | Sign in with Apple (skippable; "save your progress") | Account |
> | 15 | "How your free trial works" timeline (today, day 5 reminder, day 7 charge) | Trust |
> | 16 | Paywall (dismissible) then Today | Monetize |
>
> - Do not ask for HealthKit or Screen Time in onboarding. Ask in context, the first time the user adds a Sleep or Move habit or turns on a blocker integration. Use one priming sheet that explains exactly which data is read and that it stays on device.
> - Use `expo-notifications` with `allowProvisional: true` as a fallback for users who skip the prompt. Provisional delivery is quiet and goes to Notification Center, so users can keep notifications later without a scary dialog.
> - Keep claims at the level of "practice changes the brain". Never write "Nuro rewires your brain" (FTC substantiation risk; App Store 1.4.1).

---

## 6. Monetization

**What the data says**
- Hard paywalls convert downloads to paid about 5x better than freemium (10.7% vs 2.1% by day 35, RevenueCat 2026). Health & Fitness is the strongest category for trial conversion, at 37.7% median.
- 82.1% of Health & Fitness trials start on install day, so the onboarding paywall is where most revenue starts.
- In Health & Fitness, 5 to 9 day trials beat 10 to 16 day trials (46.8% vs 40.4%). Adapty's State of In-App Subscriptions 2026 puts annual plans at 60.6% of Health & Fitness revenue in 2025 (up from 51% in 2023), while RevenueCat's 2026 report gives 68%; the median yearly price is about $39.94.
- AI apps earn 41% more per payer but churn 30% faster. Duolingo moved its AI feature (Video Call) into the main paid tier once unit costs fell, and shut down the separate Max tier in November 2026.
- **Apple rules.** Guideline 3.1.2(c) requires that you "clearly describe what the user will get for the price" before asking anyone to subscribe. Since mid-January 2026, Apple has rejected free-trial toggle paywalls under 3.1.2 as "confusing and misleading" (RevenueCat blog, February 2026), and on October 10, 2026 it rejected the app Solys under 3.1.2(c) for showing "€0.38/wk" in larger type than the billed "€19.99/yr" (Devoria, October 2026). 3.1.2(a) removes apps that "trick users into purchasing a subscription under false pretenses."
- **US law.** The FTC's click-to-cancel rule was vacated on July 8, 2025. The FTC reopened rulemaking in March 2026, and ROSCA still requires clear terms, express consent and simple cancellation. Build as if the rule exists.

**Position for Nuro.** Use a soft (dismissible) paywall, not a hard one. A hard paywall would earn more per download but conflicts with the mission and with the word-of-mouth growth an anti-brain-rot brand depends on. The free tier must deliver the whole habit loop, so retention data stays honest.

> **Recommendation for Nuro: monetization plan**
>
> | Free forever | Nuro Plus |
> |---|---|
> | Up to 3 habits, weekly targets, SRBAI check-ins | Weekly AI coach "form check" and habit proposals |
> | Daily 3 Things (watch, read, listen) | Unlimited saved learnings and FSRS review (free: 30 active cards) |
> | Practice map (current state) | Practice map history, automaticity trends, monthly report |
> | 1 free streak repair per week, earn-back | 1 Hard Thing program library and custom schedules |
> | Widgets and reminders | Themes and app icons (light touch) |
>
> - **Prices (test, starting point):** $49.99/year with a 7-day free trial (highlighted), $9.99/month with no trial. The annual plan shows its monthly equivalent in *smaller* type than the billed amount. No weekly plan, because of category churn and 3.1.2(c) risk.
> - **Placement:** (1) End of onboarding, dismissible, with the close control visible right away. (2) Contextual, when the first coach form check is ready (day 7). The free user sees a real preview of one insight. (3) When review hits its card cap. At most one unsolicited paywall per 7 days.
> - **Trial transparency:** a "How your trial works" screen. Send your own reminder on day 5 (push plus email) and include a cancel link that deep-links to `itms-apps://apps.apple.com/account/subscriptions`.
> - **Later:** a win-back offer via StoreKit 2 promotional or win-back offers for churned annual users (for example 40% off year one). Use regional pricing through App Store Connect's price equalization. Wait for retention data before adding a lifetime plan ($129 to $149), and add a family plan only if a social feature ships.
> - **Expo:** `react-native-purchases` plus `react-native-purchases-ui` (RevenueCat Paywalls), so prices and copy can be tested remotely without app review.

---

## 7. Pop-ups, prompts and interruptions

**Facts:** Apple shows the review prompt at most 3 times in 365 days, and guideline 5.6.1 disallows custom review prompts. A "Do you like us? Yes/No" gate before the system prompt counts as review gating. Apple's HIG lists alerts among the most interruptive patterns and says to keep them rare.

> **Recommendation for Nuro: pop-up policy**
>
> | Type | Use for | Cap |
> |---|---|---|
> | Full-screen celebration | First rep, first full week, weekly target 4 weeks in a row, 100 lifetime reps | Max 1 per day; never stacked |
> | Bottom sheet | Coach proposal, repair offer, permission priming, contextual paywall | Max 1 unsolicited sheet per session |
> | Toast (auto-dismiss 2.5s) | "Saved to Review", "Rep logged" | Unlimited, no haptic beyond the event's own |
> | Inline card on Today | Feature announcements, tips, what's new | Never modal |
> | System review prompt | After "done for today" on a day the weekly target was hit, user active 14+ days | Self-cap 2 per year, once per version |
>
> - Nothing interrupts a rep in progress or the first session after a missed week.
> - No paywall within 24 hours of a missed target.
> - Use `expo-store-review` (`StoreReview.requestReview()`), and only after the conditions above are true.

---

## 8. Notifications and re-engagement

**What the leaders do**
- Duolingo's bandit rotates many templates and lowers a template's weight after recent use, because new copy wins briefly and then fades. The paper rewards a lesson completed within 2 hours of the send.
- The single most effective Duolingo notification was the streak saver, which fires only when a real streak is at risk (Mazal).
- Shuttleworth (secondhand, podcast): next-day reminders work best about 23.5 hours after the first practice of the day, and practice reminders stop after 7 days of inactivity.
- The "passive-aggressive owl" voice works for Duolingo's brand. It would break Nuro's no-shame principle.
- Widgets: in the Duolingo blog post "How we developed our addictive and delightful widget" (Osman Mansur and Jackson Shuttleworth, August 2023), Duolingo reports that "learners using the widget had far better retention" even when controlling for the fact that committed learners are more likely to add it, and that "half of the learners with the widget installed have a streak of at least 6 months."

> **Recommendation for Nuro: notification schedule**
>
> | Trigger | Timing | Copy rule | Cap |
> |---|---|---|---|
> | Daily cue | The user's chosen time; after 2 weeks, shift toward the median actual log time | Restate their own plan: "After coffee: 10 pages." | 1/day |
> | Week at risk | Thursday to Saturday, only if the target is still reachable | Neutral math: "2 reps this week keeps your 6-week run." | 1/week |
> | 3 Things ready | Off by default; opt-in | Single line | 1/day, merged with the daily cue if both fire |
> | Coach form check | Sunday at the user's cue time | "Your weekly form check is ready." | 1/week |
> | Inactive 7 days | Stop daily cues; send 1 at day 7, 14, 28 | Warm, no guilt: "Your map keeps its shape. One rep restarts the glow." | 3 total, then silence |
> | Trial reminder | Day 5 of trial | Factual price and date | 1 |
>
> - Hard cap: 8 pushes per week total. Quiet hours 21:30 to 07:30 unless the user's cue is inside them.
> - Keep a 10 to 12 template pool per trigger. Don't repeat a template within 7 days. Log `notification_sent`, `opened`, and `rep_within_2h` so a simple bandit can be added later.
> - Use time-sensitive interruption level only for the user's own cue, never for marketing. Guideline 4.5.4: push must not be required to use the app, and promotional push needs explicit opt-in.
> - Surfaces in priority order: home and lock screen widgets showing the weekly ring (build with `@bacons/apple-targets` in Expo, sharing data via App Groups), App Intents and Shortcuts ("Log a rep"), then a Live Activity for timed Stillness or Hard Thing sessions only.

---

## 9. Retention mechanics and the streak question

**The tension, stated plainly.** Streaks are among the strongest retention tools ever measured in consumer apps. Silverman & Barasch (seven studies, 2023) show they cut both ways: an intact logged streak increases the next action, a highlighted broken streak decreases it, the harm grows when people blame themselves, and it shrinks when the streak can be repaired. Secondhand summaries of their data report that a broken streak sometimes did worse than showing no log at all. Duolingo's answer is not to drop streaks but to surround them with forgiveness: equipped freezes, the Weekend Amulet, free Earn Back, and one-off revival events such as Streak Revival (15.4M learners).

**What is evidence-based vs vanity**

| Mechanic | Evidence | Fit for Nuro |
|---|---|---|
| Streak + freeze/repair | Strong (Duolingo tests, JCR 2023) | Yes, weekly form |
| Milestone celebrations | +1.7% new-learner D7 | Yes |
| Leagues/leaderboards | Strong at Duolingo scale (+17% learning time) | Not at launch: needs user density; ranking conflicts with no-shame |
| Friend streaks | One-third of Duolingo DAUs had one (Q4 2024 letter) | Phase 2: opt-in "practice buddy" |
| XP/gems economy | Mixed; Duolingo itself found XP-linked streaks confusing | No |
| Progress maps/rings | Strong design precedent (Apple rings, Gentler Streak) | Yes: practice map |
| Random rewards | Hooked model; ethical risk | Only as content novelty |

> **Recommendation for Nuro: retention stack**
> 1. **Weekly streak ("weeks on target")** per user, not per habit. A week counts if the user hits their own targets in at least 2 of their habits.
> 2. **One free repair per week**, applied automatically and shown as "Covered: rest day". This follows Silverman & Barasch's finding that external attribution reduces the harm.
> 3. **Earn back:** after a missed week, 3 reps within 72 hours restore the run, free.
> 4. **Never show zero.** Show "lifetime reps" (only goes up) and "current run". The map decays with a 21-day half-life but keeps a floor.
> 5. **Done for today** after the daily loop: a clear end with no infinite feed.
> 6. **Milestones** at weeks 1, 4, 12, 26, 52, plus "first time automaticity > 4/7" on SRBAI. Automaticity is Nuro's unique identity metric.
> 7. **Weekly coach form check** as the weekly investment ritual.
> 8. **Phase 2:** opt-in buddy accountability (shared weekly ring, no rankings).

---

## 10. UI/UX and visual design

**Platform rules (Apple HIG):** touch targets at least 44x44 pt; respect safe areas; support Dynamic Type; use SF Symbols for system concepts; keep primary actions within thumb reach; honor Reduce Motion and Increase Contrast. Text contrast should meet WCAG 4.5:1 for body and 3:1 for large text.

**What leaders do**
- **Characters are state machines.** Duolingo animates its cast in Rive, with idle, speaking and celebrating states driven by app events. Characters appear inside exercises, not only on splash screens.
- **Calm, personal data.** Gentler Streak shows monthly progress against your own history, which Apple called out in its award.
- **Finch's companion** reacts kindly to absence. The bird waits; it is never hurt by the user.

> **Recommendation for Nuro**
> - **Grid:** 8pt base (4pt for fine adjustments). Screen margins 20pt. Card padding 16pt. Section gaps 24 to 32pt.
> - **Layout:** content in the top two-thirds, primary CTA pinned bottom (56pt tall, full width minus margins) above the tab bar.
> - **Type:** system font (SF Pro) mapped to iOS text styles (Large Title 34, Title 1 28, Title 2 22, Headline 17 semibold, Body 17, Footnote 13). Let `allowFontScaling` stay on; set `maxFontSizeMultiplier` around 1.6 only on dense chips.
> - **Color:** semantic tokens with light and dark values from day one. Use one accent color for "glow" (practice), never red for missed days.
> - **Motion:** Reanimated springs (damping about 18, stiffness about 180) for check-offs. 200 to 300 ms for transitions. Celebrations under 1.5 s and skippable. With Reduce Motion on (`useReducedMotion()`), swap motion for opacity fades.
> - **Mascot or agent:** if Nuro uses a guide (for example "the coach"), give it 5 states (idle, encourage, think, celebrate, rest), built in Rive (`rive-react-native`). It never shames and never appears on missed-day screens.
> - **Empty states:** every tab explains what will appear and when ("Your first review card arrives after you save a learning").
> - **Loading:** skeletons for the feed and map, never a spinner on Today. Today renders from local storage (MMKV or SQLite) first.

---

## 11. Haptics

**Apple HIG principles:** use haptics consistently, so the same pattern always means the same thing; "Avoid overusing haptics"; prefer a small number of significant interactions; make haptics optional; use system patterns according to their documented meanings.

> **Recommendation for Nuro: haptics map** (`expo-haptics`)
>
> | Event | Call |
> |---|---|
> | Habit rep logged | `notificationAsync(Success)` |
> | Weekly target hit / milestone screen | `notificationAsync(Success)` then `impactAsync(Medium)` 120 ms later |
> | Hard Thing completed | `impactAsync(Heavy)` |
> | 3 Things item done | `impactAsync(Light)` |
> | "Done for today" state | `notificationAsync(Success)`, once per day |
> | SRBAI scale step, chips, pickers | `selectionAsync()` |
> | Review card flip | `impactAsync(Soft)` |
> | Repair applied | `impactAsync(Soft)` |
> | Coach proposal approved | `notificationAsync(Success)` |
> | Validation problem | `notificationAsync(Warning)` |
> | Real failure (sync, purchase) | `notificationAsync(Error)` |
> | Scroll, tab switch, paywall open, missed day, notification arrival | None |
>
> - Put this in one `haptics.ts` module keyed by event name. No direct calls in components.
> - Settings has a "Haptics" toggle (default on) and a lint rule forbids importing `expo-haptics` outside the module.
> - Budget: no more than about 6 haptics in a normal daily session.

---

## 12. Brand system (skeleton to fill in)

**How top teams keep consistency** [Expert]: one source of truth for tokens, a component library that only accepts tokens, written voice rules with good and bad examples, and character or motion rules owned by one person. Duolingo built visemes, per-character expressions and a design guide before animating at scale.

> **Brand guide skeleton**
> - **Voice:** warm, plain, coach-not-cop. Do: "One rep keeps the glow." Don't: "You failed your streak." Banned: guilt, fear, comparisons with other users, medical claims.
> - **Copy rules:** sentence case; numbers as digits; one idea per screen; button labels are verbs ("Log rep", "Commit to my week").
> - **Color tokens:** `bg`, `surface`, `surfaceRaised`, `text`, `textMuted`, `accentGlow`, `accentGlowDim`, `success`, `warning`, `danger` (errors only), `focusArea.{move,learn,write,read,sleep,stillness,connect}`, each with light and dark values.
> - **Type tokens:** `largeTitle`, `title1`, `title2`, `headline`, `body`, `callout`, `footnote`, `caption` mapped to iOS styles.
> - **Spacing tokens:** `xs 4, sm 8, md 12, lg 16, xl 24, 2xl 32, 3xl 48`. **Radius:** `sm 8, md 12, lg 20, pill 999`.
> - **Motion tokens:** `fast 150ms`, `base 250ms`, `slow 400ms`, `spring.snappy`, `spring.gentle`; reduce-motion fallbacks.
> - **Haptic tokens:** the event map in Section 11.
> - **Illustration rules:** one line weight; nodes and network metaphor only; no anatomical brains claiming accuracy.
> - **Tooling:** tokens in `theme/tokens.ts` (optionally generated with Style Dictionary from Figma Variables). Use a typed theme with Unistyles or Restyle. Keep a Storybook for React Native or a hidden in-app "component gallery" screen.

---

## 13. Navigation map and screen specs

```
Tab bar (4): Today | Practice | Library | You
Today ─ Coach sheet (weekly) ─ Rep logger ─ Celebration
Practice ─ Habit detail ─ Edit habit ─ Hard Thing ─ Review session
Library ─ 3 Things item ─ Saved learnings
You ─ Practice map ─ Insights (Plus) ─ Settings ─ Subscription
Modal routes: Paywall, Permission primers, Onboarding
```
(Expo Router: `app/(tabs)/today.tsx`, etc.; modals in `app/(modals)/`.)

| Screen | Top | Middle | Bottom (thumb zone) |
|---|---|---|---|
| **Today** | Date, weekly ring (habits on target this week) | 2 to 3 habit rows (tap to log; long-press for SRBAI), 3 Things progress strip, coach card (Sundays) | Primary CTA: next undone action; becomes "Done for today" |
| **Practice** | Segmented control: Habits / Review | Habit cards with weekly dots and automaticity trend; review queue count | "Start review (6 cards)" |
| **Library / 3 Things** | "Today's 3" with a hard cap label | Watch, Read, Listen cards with time estimates | After 3: end-state illustration, "Back tomorrow" |
| **Review** | Card count, progress bar | One card, tap to reveal | 4 FSRS grade buttons (Again/Hard/Good/Easy) |
| **Coach** (sheet) | "Week 6 form check" | 3 observations, 1 proposed change with reasoning | "Approve" / "Not now" / "Edit" |
| **You / Practice map** | Map (nodes glow by reps, fade over 21 days) | Lifetime reps, weeks on target, automaticity by habit | Settings entry |
| **Paywall** | Outcome headline + 3 benefits | Plan cards: annual (billed amount largest) and monthly | "Start 7-day free trial", Restore, Terms, Privacy, visible close |
| **Settings** | Reminders (time per habit), haptics, sound | Health/Screen Time connections, data export, delete account | Version, support |

---

## 14. Metrics and experimentation

> **Recommendation for Nuro**
> - **North star:** Weekly Practicing Users, meaning users who hit their weekly target that week. This is Nuro's version of CURR. Also track week-over-week retention of that group.
> - **Activation:** within 72 hours of install, the user logs 2+ reps on 2 different days and sets an implementation intention.
> - **Health metrics:** D1, D7, D30 and W4, W12; DAU/WAU; median minutes per day (alert if above 10); notification opt-in; trial start rate, trial-to-paid, refund rate; and average SRBAI change at week 6.
> - **Core events:** `onboarding_step_viewed`, `first_rep_logged`, `habit_created`, `rep_logged`, `srbai_submitted`, `three_things_item_done`, `done_for_today`, `learning_saved`, `review_session_done`, `coach_check_viewed`, `coach_change_approved`, `repair_applied`, `earn_back_completed`, `notification_opened`, `paywall_viewed{placement}`, `trial_started`, `subscription_converted`.
> - **Tools:** PostHog (events, funnels, feature flags, session replay) plus RevenueCat Experiments for price and paywall tests.
> - **Sample size reality:** to detect a D7 lift from 25% to 27% at 80% power you need about 7,500 users per arm. Until then, test only big swings (paywall placement, trial length, onboarding with or without the first rep). Read retention curves by weekly cohort and keep a changelog of releases.

---

## 15. What leading builders say (short paraphrases)

- **Streaks amplify, they don't create value.** If users don't value the product, streaks won't fix it (Shuttleworth, Duolingo).
- **Small copy changes move retention.** "Commit to my goal" beat "Continue" (Shuttleworth).
- **Find the one rate that drives the business** and organize teams around it (Mazal, CURR).
- **Notifications are a scarce resource.** Duolingo required CEO approval to send more (Mazal).
- **Teach better and monetization follows** (von Ahn, Q3 2026 letter).
- **Start tiny, celebrate right away** (BJ Fogg, Tiny Habits) [Expert].
- **Progress against yourself, not others** (Gentler Streak's award citation).
- **Common mistakes:** shipping the streak before the core value works, overcomplicated reward economies, more notifications instead of better ones, and long onboarding that collects data it never uses.

---

## 16. Do-not-do list

1. Trial toggles, or weekly or monthly-equivalent prices shown larger than the billed amount (3.1.2 toggle rejections since mid-January 2026; Solys rejected under 3.1.2(c) in October 2026).
2. Delayed or hidden close buttons, fake countdown timers, "only 2 spots left".
3. Confirmshaming ("No, I like brain rot").
4. Custom review gates or pre-prompts (5.6.1), or forcing a rating to use the app (3.2.2).
5. Guilt or fear notifications, crying mascots, or "your streak died".
6. Selling streak repairs for money. This conflicts with Nuro's principles, and Duolingo itself moved toward a free Earn Back.
7. Global leaderboards and demotion for new users.
8. Infinite feeds, autoplay, or more than 3 items in Library.
9. Health or brain claims beyond the cited evidence (FTC; App Store 1.4.1). No "IQ", "rewire in 7 days" or "clinically proven" without trials.
10. Asking for every permission at launch, or making push or HealthKit required.
11. Hard-to-cancel flows. ROSCA applies even with click-to-cancel vacated.
12. An AI that writes the user's reflections or saved learnings (your own principle; it also protects learning value).

---

## 17. Prioritized implementation checklist (Expo / React Native)

**P0: before TestFlight**
1. Tokens (`theme/tokens.ts`), typed theme, dark mode, Dynamic Type check at the largest accessibility size.
2. Expo Router with 4 tabs plus modal stack; Today renders from local storage (MMKV or expo-sqlite).
3. Habit model with weekly targets, repair, earn-back and lifetime reps; unit tests for week boundaries and time zones.
4. The 16-screen onboarding above, with the first rep at screen 10.
5. `haptics.ts` event map plus settings toggle.
6. `expo-notifications`: priming, provisional fallback, the daily cue, 8 per week cap logic, inactivity taper.
7. PostHog events and activation funnel.

**P1: before public launch**
8. RevenueCat (`react-native-purchases`, `-ui`): annual with 7-day trial plus monthly; trial timeline screen; day 5 reminder; restore; terms and privacy links.
9. 3 Things feed with hard cap and end state.
10. FSRS review (for example the `ts-fsrs` package) with a 30-card free cap.
11. Practice map (Skia via `@shopify/react-native-skia`) with 21-day half-life and floor; Reduce Motion variant.
12. Review prompt logic (`expo-store-review`) with the conditions in Section 7.
13. Privacy manifest, account deletion, and App Review notes explaining the subscription.

**P2: first 90 days after launch**
14. Weekly coach form check (server-side LLM; log cost per check; approve/edit flow).
15. Home and lock screen widgets via `@bacons/apple-targets`; "Log a rep" App Intent.
16. Contextual HealthKit (Sleep, Move) and optional Screen Time integration.
17. Notification template rotation and simple bandit.
18. Paywall placement and trial-length tests in RevenueCat Experiments.
19. Opt-in practice buddy (shared weekly ring).

---

## 18. Caveats

- **Vendor data.** RevenueCat, Airship, AppsFlyer and Mobbin are vendors. Their samples skew toward their customers. Retention benchmarks in particular vary 2x between sources.
- **Self-reported data.** Duolingo's experiment results are self-reported. Some are old (Weekend Amulet, 2017), and most are relative lifts on a huge base. A small app will not see the same numbers.
- **Secondhand figures.** The 23.5-hour reminder timing comes only from podcast remarks. Exact percentages from Silverman & Barasch's individual studies come via secondary summaries; the direction of the effects comes from the published abstract. Finch revenue figures are estimates, not company-reported.
- **Regulation.** It may change. The FTC opened new negative-option rulemaking in 2026, so recheck before launch.
- **Prices.** The suggested prices are starting hypotheses, not findings. Test them.

---

## Sources

- Lenny's Newsletter, How Duolingo reignited user growth: https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth
- Duolingo Q3 2026 shareholder letter (SEC): https://www.sec.gov/Archives/edgar/data/0001562088/000162828026069474/q3fy26duolingo9-30x26share.htm
- Duolingo FY2025 10-K (SEC): https://www.sec.gov/Archives/edgar/data/1562088/000162828026012494/duol-20251231.htm
- Duolingo Q4 2024 shareholder letter (SEC): https://www.sec.gov/Archives/edgar/data/1562088/000156208825000039/q4fy24duolingo12-31x24shar.htm
- Duolingo investor relations file: https://investors.duolingo.com/static-files/3c8277ee-bc94-4f5d-9b77-0db3e46f88b8
- Duolingo blog, How the streak builds habit: https://blog.duolingo.com/how-duolingo-streak-builds-habit
- Duolingo blog, How streaks keep learners committed: https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/
- Duolingo blog, Improving the streak: https://blog.duolingo.com/improving-the-streak
- Duolingo blog, Building character: https://blog.duolingo.com/building-character/
- Duolingo blog, World character visemes: https://blog.duolingo.com/world-character-visemes
- Yancey & Settles, KDD 2020 (notification bandit): https://research.duolingo.com/papers/yancey.kdd20.pdf
- Lenny's Newsletter, Behind the product: Duolingo streaks: https://www.lennysnewsletter.com/p/behind-the-product-duolingo-streaks
- Sub Club podcast, Jackson Shuttleworth on reactivation timing: https://subclub.com/episode/how-to-time-reactivation-campaigns-for-maximum-impact-jackson-shuttleworth-duolingo
- CU Boulder, On or off track: how broken streaks affect consumer decisions: https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions
- Apple Newsroom, 2024 Apple Design Award winners: https://www.apple.com/newsroom/2024/06/apple-announces-winners-of-the-2024-apple-design-awards/
- BGR, Gentler Streak redesign: https://www.bgr.com/tech/gentler-streak-gets-a-major-redesign-focused-on-your-wellbeing/
- RevenueCat, State of Subscription Apps: https://www.revenuecat.com/state-of-subscription-apps
- RevenueCat, Free trial length: https://www.revenuecat.com/blog/growth/free-trial-length
- RevenueCat, Web-to-app onboarding funnel: https://www.revenuecat.com/blog/growth/web-to-app-onboarding-funnel
- SaaStr, Top 10 learnings from RevenueCat SOSA: https://saastr.com/the-top-10-learnings-from-revenuecats-state-of-subscription-apps-how-115000-mobile-apps-deliver-16b-in-revenue-whats-working-whats-quietly-killing-growth
- PPC Land, AI apps earn 41% more per user but churn 30% faster: https://ppc.land/ai-apps-earn-41-more-per-user-but-churn-30-faster-revenuecat-finds/
- Airship 2025 push notification benchmarks: https://growth.airship.com/rs/313-QPJ-195/images/Airship-2025-Push-Notification-Benchmarks-EN.pdf?version=0
- MobiLoud, Push notification statistics: https://www.mobiloud.com/blog/push-notification-statistics/
- MobiLoud, Push notifications iOS vs Android: https://www.mobiloud.com/blog/push-notifications-ios-vs-android/
- Braze, Mobile app retention: https://www.braze.com/resources/articles/mobile-app-retention
- Stream, App retention guide: https://getstream.io/blog/app-retention-guide/
- Mobbin, The long onboarding: a study of 1,460 flows: https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows
- Retention.blog, The longest onboarding ever: https://www.retention.blog/p/the-longest-onboarding-ever
- Apple Developer, Ratings and reviews: https://developer.apple.com/app-store/ratings-and-reviews/
- Apple HIG, Playing haptics: https://developer.apple.com/design/human-interface-guidelines/playing-haptics
- Sensor Tower, Finch overview: https://app.sensortower.com/overview/1528595748?country=US
- Android Authority, Duolingo revive broken streak event: https://www.androidauthority.com/duolingo-revive-broken-streak-event-3673004/
- Deconstructor of Fun, Duolingo streak mechanics: https://duolingo.deconstructoroffun.com/mechanics/streaks
- Netz-Trends, FTC click-to-cancel rule status 2026: https://www.netz-trends.de/us/us-ftc-click-to-cancel-rule-status-2026/
- Chargeflow, Negative option billing: https://www.chargeflow.io/blog/negative-option-billing
- Snappai, Hard paywall vs freemium: https://snappai.co/blog/hard-paywall-vs-freemium
