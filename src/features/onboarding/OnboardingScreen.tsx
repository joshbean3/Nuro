import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ANCHORS, AREA_INFO, ENV_ACTIONS, PLACES, WANT_TO_AREA, ob } from '@/copy/onboarding';
import { areaLabel } from '@/copy/today';
import { settingsCopy } from '@/copy/settings';
import { useDbQuery } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { settingsRepo } from '@/data/settings';
import { FOCUS_AREAS, MAX_BUILDING_HABITS } from '@/domain/habits';
import { computeMap } from '@/domain/map';
import { today } from '@/domain/time';
import { Paywall } from '@/features/plus/Paywall';
import { TrialTimeline } from '@/features/plus/TrialTimeline';
import { PracticeMap } from '@/features/you/PracticeMap';
import { StudyBadge } from '@/science/StudyBadge';
import { getStudy } from '@/science/studies';
import { appClock } from '@/services/clock';
import { haptic } from '@/services/haptics';
import { requestReminderPermission, scheduleDailyReminder } from '@/services/notifications';
import { color, radius, space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Bars, RangeCurve, ShapeLine } from '@/ui/charts';
import { Chips } from '@/ui/Chips';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

import { ONBOARDING_SLUGS, type OnboardingSlug } from './slugs';
import { useDraft } from './store';

const TOTAL = ONBOARDING_SLUGS.length;

function nextOf(slug: OnboardingSlug): OnboardingSlug | null {
  const i = ONBOARDING_SLUGS.indexOf(slug);
  return ONBOARDING_SLUGS[i + 1] ?? null;
}

export function finishOnboarding() {
  settingsRepo.set('onboardingDone', true);
  if (!settingsRepo.get('installedOn')) settingsRepo.set('installedOn', today(appClock));
  useDraft.getState().reset();
  router.replace('/today');
}

/** Parse "61% vs 40% recall" from a study's number field into bar shares. */
function barsFromStudy(id: string, labels: [string, string]) {
  const n = getStudy(id)?.number ?? '';
  const m = n.match(/(\d+)%\s*vs\s*(\d+)%/);
  if (!m) return null;
  const a = Number(m[1]);
  const b = Number(m[2]);
  return [
    { value: a / 100, label: `${labels[0]} ${a}%`, accent: true },
    { value: b / 100, label: `${labels[1]} ${b}%` },
  ];
}

export function OnboardingScreen({ slug }: { slug: OnboardingSlug }) {
  const d = useDraft();
  const [blocked, setBlocked] = useState(false);
  const [moreStudies, setMoreStudies] = useState(false);
  const [envDone, setEnvDone] = useState<string | null>(null);
  const step = ONBOARDING_SLUGS.indexOf(slug) + 1;
  const go = () => {
    const n = nextOf(slug);
    if (n) router.push({ pathname: '/onboarding/[slug]', params: { slug: n } });
    else finishOnboarding();
  };

  const header = (
    <Text variant="label" color="textMuted">
      {ob.step(step, TOTAL)}
    </Text>
  );

  const map = useDbQuery(() => computeMap(habitsRepo.all(), logsRepo.all(), today(appClock)));

  switch (slug) {
    case 'promise':
      return (
        <Screen footer={<Button label={ob.promise.cta} onPress={go} />}>
          {header}
          <Text variant="largeTitle">{ob.promise.title}</Text>
          <Text variant="title2" color="accentGlow">
            {ob.promise.sub}
          </Text>
          <Text color="textMuted">{ob.promise.body}</Text>
          <StudyBadge id="NP04" />
        </Screen>
      );

    case 'age-gate':
      return (
        <Screen
          footer={
            blocked ? null : (
              <View style={styles.stack}>
                <Button label={ob.age.yes} onPress={go} />
                <Button kind="secondary" label={ob.age.no} onPress={() => setBlocked(true)} />
              </View>
            )
          }
        >
          {header}
          <Text variant="largeTitle">{ob.age.title}</Text>
          <Text color="textMuted">{blocked ? ob.age.blocked : ob.age.body}</Text>
        </Screen>
      );

    case 'want-back':
      return (
        <Screen
          footer={
            <Button
              label={ob.next}
              onPress={() => {
                const suggested = [...new Set(d.wantBack.map((w) => WANT_TO_AREA[w]!))].slice(0, 3);
                if (d.areas.length === 0) d.set({ areas: suggested });
                go();
              }}
            />
          }
        >
          {header}
          <Text variant="label" color="textMuted">
            {ob.wantBack.label}
          </Text>
          <Text variant="largeTitle">{ob.wantBack.title}</Text>
          <Text color="textMuted">{ob.wantBack.body}</Text>
          <Chips
            options={ob.wantBack.options}
            selected={d.wantBack}
            onToggle={(v) =>
              d.set({
                wantBack: d.wantBack.includes(v)
                  ? d.wantBack.filter((x) => x !== v)
                  : [...d.wantBack, v],
              })
            }
          />
          <Card>
            <Text>{ob.wantBack.line}</Text>
            <StudyBadge id="DG03" />
          </Card>
        </Screen>
      );

    case 'evidence-plasticity':
      return (
        <Screen footer={<Button label={ob.next} onPress={go} />}>
          {header}
          <Text variant="title2">{ob.plasticity.quote}</Text>
          <Text variant="label" color="textMuted">
            {ob.plasticity.quoteBy}
          </Text>
          <StudyBadge id="NP00" />
          <Card>
            <Text variant="headline">{ob.plasticity.chartTitle}</Text>
            <ShapeLine points={[0.2, 0.85, 0.55]} labels={ob.plasticity.chartLabels} />
            <StudyBadge id="NP04" />
          </Card>
          <Text variant="title2" color="accentGlow">
            {ob.plasticity.age}
          </Text>
          <StudyBadge id="FA01" />
          <Button
            kind="ghost"
            label={moreStudies ? ob.plasticity.less : ob.plasticity.more}
            onPress={() => setMoreStudies(!moreStudies)}
          />
          {moreStudies ? (
            <View style={styles.stack}>
              {['NP03', 'NP05', 'NP16', 'NP19', 'NP20', 'NP15'].map((id) => (
                <View key={id} style={styles.studyRow}>
                  <Text variant="callout">{getStudy(id)?.oneLiner}</Text>
                  <StudyBadge id={id} />
                </View>
              ))}
            </View>
          ) : null}
        </Screen>
      );

    case 'focus-areas':
      return (
        <Screen footer={<Button label={ob.next} disabled={d.areas.length < 1} onPress={go} />}>
          {header}
          <Text variant="label" color="textMuted">
            {ob.areas.label}
          </Text>
          <Text variant="largeTitle">{ob.areas.title}</Text>
          {FOCUS_AREAS.map((area) => {
            const on = d.areas.includes(area);
            const full = !on && d.areas.length >= MAX_BUILDING_HABITS;
            return (
              <Pressable
                key={area}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on, disabled: full }}
                onPress={() => {
                  if (full) return haptic('validation');
                  haptic('select');
                  d.set({ areas: on ? d.areas.filter((a) => a !== area) : [...d.areas, area] });
                }}
                style={[styles.area, on && styles.areaOn, full && { opacity: 0.45 }]}
              >
                <Text variant="headline" color={on ? 'accentGlow' : 'text'}>
                  {areaLabel[area]}
                </Text>
                <Text variant="callout" color="textMuted">
                  {AREA_INFO[area].mechanism}
                </Text>
                {on ? <StudyBadge id={AREA_INFO[area].study} /> : null}
              </Pressable>
            );
          })}
          <Text variant="hand" color="textMuted">
            {d.areas.length >= MAX_BUILDING_HABITS ? ob.areas.max : ob.areas.note}
          </Text>
        </Screen>
      );

    case 'tiny-habits': {
      const ready = d.areas.every((a) => d.tiny[a]);
      return (
        <Screen footer={<Button label={ob.next} disabled={!ready} onPress={go} />}>
          {header}
          <Text variant="largeTitle">{ob.tiny.title}</Text>
          <Text color="textMuted">{ob.tiny.body}</Text>
          {d.areas.map((area) => (
            <View key={area} style={styles.stack}>
              <Text variant="label" color="textMuted">
                {areaLabel[area]}
              </Text>
              <Chips
                options={AREA_INFO[area].tiny.map((t) => ({ value: t, label: t }))}
                selected={d.tiny[area] ? [d.tiny[area]!] : []}
                onToggle={(v) => d.set({ tiny: { ...d.tiny, [area]: v } })}
              />
            </View>
          ))}
        </Screen>
      );
    }

    case 'if-then':
      return (
        <Screen footer={<Button label={ob.next} onPress={go} />}>
          {header}
          <Text variant="largeTitle">{ob.ifThen.title}</Text>
          <Card>
            <Text variant="title2">{ob.ifThen.sentence(d.anchor, d.place)}</Text>
            <StudyBadge id="HB05" />
          </Card>
          <Text variant="label" color="textMuted">
            {ob.ifThen.anchor}
          </Text>
          <Chips
            options={ANCHORS.map((a) => ({ value: a, label: a }))}
            selected={[d.anchor]}
            onToggle={(v) => d.set({ anchor: v })}
          />
          <Text variant="label" color="textMuted">
            {ob.ifThen.place}
          </Text>
          <Chips
            options={PLACES.map((p) => ({ value: p, label: p }))}
            selected={[d.place]}
            onToggle={(v) => d.set({ place: v })}
          />
          <Text variant="label" color="textMuted">
            {ob.ifThen.env}
          </Text>
          <Chips
            options={ENV_ACTIONS.map((e) => ({ value: e, label: envDone === e ? `${e} ✓` : e }))}
            selected={envDone ? [envDone] : []}
            onToggle={(v) => setEnvDone(v)}
          />
        </Screen>
      );

    case 'evidence-habits':
      return (
        <Screen footer={<Button label={ob.next} onPress={go} />}>
          {header}
          <Text variant="largeTitle">{ob.habitsCard.title}</Text>
          <Card>
            <RangeCurve />
            <Text>{ob.habitsCard.body}</Text>
            <StudyBadge id="HB02" />
            <StudyBadge id="HB01" />
          </Card>
        </Screen>
      );

    case 'weekly-target':
      return (
        <Screen
          footer={
            <Button
              label={ob.target.cta}
              onPress={() => {
                if (!d.committed) {
                  const date = today(appClock);
                  d.areas.forEach((area) =>
                    habitsRepo.create(
                      {
                        area,
                        title: d.tiny[area] ?? AREA_INFO[area].tiny[0]!,
                        weeklyTarget: d.weeklyTarget,
                        anchor: d.anchor,
                        location: d.place,
                      },
                      date,
                    ),
                  );
                  if (!settingsRepo.get('installedOn')) settingsRepo.set('installedOn', date);
                  d.set({ committed: true });
                }
                haptic('proposalApproved');
                go();
              }}
            />
          }
        >
          {header}
          <Text variant="largeTitle">{ob.target.title}</Text>
          <Text color="textMuted">{ob.target.body}</Text>
          <View style={styles.stepper}>
            <Button
              kind="secondary"
              label="−"
              onPress={() => d.set({ weeklyTarget: Math.max(2, d.weeklyTarget - 1) })}
            />
            <Text variant="title1" accessibilityLiveRegion="polite">
              {ob.target.unit(d.weeklyTarget)}
            </Text>
            <Button
              kind="secondary"
              label="+"
              onPress={() => d.set({ weeklyTarget: Math.min(7, d.weeklyTarget + 1) })}
            />
          </View>
          <StudyBadge id="HB09" />
        </Screen>
      );

    case 'first-rep': {
      const habits = habitsRepo.active();
      const date = today(appClock);
      return (
        <Screen>
          {header}
          <Text variant="largeTitle">{ob.firstRep.title}</Text>
          <Text color="textMuted">{ob.firstRep.body}</Text>
          {habits.map((h) => (
            <Card key={h.id}>
              <Text variant="title2">{h.title}</Text>
              <Text variant="label" color="textMuted">
                {areaLabel[h.area]}
              </Text>
              <Button
                label={ob.firstRep.did}
                onPress={() => {
                  if (!logsRepo.isLogged(h.id, date)) logsRepo.log(h.id, appClock);
                  haptic('repLogged');
                  go();
                }}
              />
            </Card>
          ))}
        </Screen>
      );
    }

    case 'first-bud':
      return (
        <Screen footer={<Button label={ob.firstBud.cta} onPress={go} />}>
          {header}
          <Text variant="largeTitle">{ob.firstBud.title}</Text>
          <PracticeMap state={map} />
          <Text variant="label" color="textMuted" style={styles.center}>
            {settingsCopy.mapCaption}
          </Text>
          <Text variant="title2">{ob.firstBud.line}</Text>
          <StudyBadge id="NP01" />
        </Screen>
      );

    case 'notifications': {
      const time = settingsRepo.get('reminderTime');
      return (
        <Screen
          footer={
            <View style={styles.stack}>
              <Button
                label={ob.notify.yes}
                onPress={async () => {
                  if (await requestReminderPermission()) {
                    const first = habitsRepo.active()[0]?.title ?? null;
                    await scheduleDailyReminder(time, settingsCopy.reminderBody(first));
                    settingsRepo.set('reminderEnabled', true);
                  }
                  go();
                }}
              />
              <Button kind="secondary" label={ob.notify.no} onPress={go} />
            </View>
          }
        >
          {header}
          <Text variant="largeTitle">{ob.notify.title}</Text>
          <Text color="textMuted">{ob.notify.body(d.anchor, time)}</Text>
        </Screen>
      );
    }

    case 'evidence-recall': {
      const bars = barsFromStudy('SR02', [ob.recall.testing, ob.recall.rereading]);
      return (
        <Screen footer={<Button label={ob.next} onPress={go} />}>
          {header}
          <Text variant="largeTitle">{ob.recall.title}</Text>
          <Card>
            {bars ? <Bars bars={bars} /> : null}
            <StudyBadge id="SR02" />
          </Card>
          <Text color="textMuted">{ob.recall.body}</Text>
        </Screen>
      );
    }

    case 'account':
      return (
        <Screen footer={<Button label={ob.next} onPress={go} />}>
          {header}
          <Text variant="largeTitle">{ob.account.title}</Text>
          <Text color="textMuted">{ob.account.body}</Text>
        </Screen>
      );

    case 'trial-timeline':
      return (
        <Screen footer={<Button label={ob.next} onPress={go} />}>
          {header}
          <Text variant="largeTitle">How your free trial works</Text>
          <TrialTimeline />
        </Screen>
      );

    case 'paywall':
      return (
        <Screen>
          <Paywall onDone={finishOnboarding} />
        </Screen>
      );
  }
}

const styles = StyleSheet.create({
  stack: { gap: space.sm },
  center: { textAlign: 'center' },
  studyRow: { gap: space.xs, paddingVertical: space.xs },
  area: {
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.xs,
  },
  areaOn: { borderColor: color.accentGlow },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
});
