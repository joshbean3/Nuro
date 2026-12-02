import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { hardCopy as c } from '@/copy/hardThing';
import { hardRepo } from '@/data/hardThings';
import { settingsRepo } from '@/data/settings';
import { THEMES, secondsLeft, themeSpec, type HardTheme } from '@/domain/hardThing';
import { StudyBadge } from '@/science/StudyBadge';
import { resolveBadge } from '@/science/studies';
import { appClock } from '@/services/clock';
import { haptic } from '@/services/haptics';
import { color, radius, space, type } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Bars, ShapeLine } from '@/ui/charts';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

type Phase = 'pick' | 'ready' | 'running' | 'reflect';

export function HardThingFlow() {
  const saved = settingsRepo.get('hardTheme') as HardTheme | null;
  const [theme, setTheme] = useState<HardTheme | null>(saved);
  const [phase, setPhase] = useState<Phase>(saved ? 'ready' : 'pick');
  const [reflection, setReflection] = useState('');

  if (phase === 'pick' || !theme) {
    return (
      <ThemePicker
        initial={theme}
        onPick={(t) => {
          settingsRepo.set('hardTheme', t);
          setTheme(t);
          setPhase('ready');
        }}
      />
    );
  }

  const spec = themeSpec(theme);
  const copy = c.themes[theme];

  if (phase === 'running' && spec.minutes) {
    return <Timer minutes={spec.minutes} title={copy.title} onEnd={() => setPhase('reflect')} />;
  }

  if (phase === 'reflect') {
    const finish = (text: string | null) => {
      hardRepo.complete(theme, spec.minutes, text, appClock);
      haptic('hardThingDone');
      router.back();
    };
    return (
      <Screen
        footer={
          <>
            <Button label={c.save} onPress={() => finish(reflection)} />
            <Button kind="ghost" label={c.skip} onPress={() => finish(null)} />
          </>
        }
      >
        <Text variant="largeTitle">{c.doneTitle}</Text>
        <Text color="textMuted">{c.reflectPrompt}</Text>
        <TextInput
          value={reflection}
          onChangeText={setReflection}
          placeholder={c.reflectPlaceholder}
          placeholderTextColor={color.textFaint}
          multiline
          maxLength={240}
          style={styles.input}
          accessibilityLabel={c.reflectPrompt}
        />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button
            label={spec.minutes ? c.begin : c.markDone}
            onPress={() => setPhase(spec.minutes ? 'running' : 'reflect')}
          />
          <Button kind="ghost" label={c.changeTheme} onPress={() => setPhase('pick')} />
        </>
      }
    >
      <Text variant="label" color="accentGlow">
        {`${c.label} · ${c.now}`}
      </Text>
      <Text variant="largeTitle">{copy.title}</Text>
      <Text color="textMuted">{copy.detail}</Text>
      <Text variant="label" color="textMuted">
        {spec.minutes ? c.minutes(spec.minutes) : c.untimed}
      </Text>
      {theme === 'physicalEdge' ? <Text color="textMuted">{c.safety}</Text> : null}
      {spec.studyIds.map((id) => (
        <StudyBadge key={id} id={id} />
      ))}
    </Screen>
  );
}

function ThemePicker({
  initial,
  onPick,
}: {
  initial: HardTheme | null;
  onPick: (t: HardTheme) => void;
}) {
  const [sel, setSel] = useState<HardTheme | null>(initial);
  const np27Ready = resolveBadge('NP27').kind === 'ok';
  return (
    <Screen footer={<Button label={c.start} disabled={!sel} onPress={() => sel && onPick(sel)} />}>
      <Text variant="label" color="accentGlow">
        {c.label}
      </Text>
      <Text variant="largeTitle">{c.introTitle}</Text>
      <Text color="textMuted">{c.introBody}</Text>
      <Card>
        <Text variant="headline">{c.demandLabel}</Text>
        <ShapeLine points={[0.2, 0.35, 0.5, 0.65, 0.8]} />
        <StudyBadge id="NP13" />
      </Card>
      {np27Ready ? (
        <Card>
          <Bars
            bars={[
              { value: 0.3, label: c.barsLabels[0]! },
              { value: 0.9, label: c.barsLabels[1]!, accent: true },
              { value: 0.25, label: c.barsLabels[2]! },
            ]}
          />
          <StudyBadge id="NP27" />
        </Card>
      ) : null}
      <Text color="textMuted">{c.willpower}</Text>
      <StudyBadge id="HT02" />
      <Text variant="title2">{c.pickTitle}</Text>
      {THEMES.map((s) => (
        <Pressable
          key={s.theme}
          accessibilityRole="radio"
          accessibilityState={{ selected: sel === s.theme }}
          onPress={() => {
            haptic('select');
            setSel(s.theme);
          }}
          style={[styles.theme, sel === s.theme && styles.themeOn]}
        >
          <Text variant="headline" color={sel === s.theme ? 'accentGlow' : 'text'}>
            {c.themes[s.theme].title}
          </Text>
          <Text variant="callout" color="textMuted">
            {c.themes[s.theme].detail}
          </Text>
        </Pressable>
      ))}
      <Text variant="footnote" color="textMuted">
        {c.perWeek(settingsRepo.get('hardPerWeek'))}
      </Text>
    </Screen>
  );
}

/** Near-empty timer: one big number, one control (FRAMEWORK §7). Time comes from timestamps. */
function Timer({ minutes, title, onEnd }: { minutes: number; title: string; onEnd: () => void }) {
  const total = minutes * 60;
  const [startedAt] = useState(() => Date.now());
  const [pausedMs, setPausedMs] = useState(0);
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    const sub = AppState.addEventListener('change', () => setNow(Date.now()));
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);

  const effectiveNow = pausedAt ?? now;
  const left = secondsLeft(startedAt, total, effectiveNow, pausedMs);

  useEffect(() => {
    if (left === 0) onEnd();
  }, [left, onEnd]);

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <Screen
      scroll={false}
      footer={
        <>
          <Button
            kind="secondary"
            label={pausedAt ? c.resume : c.pause}
            onPress={() => {
              if (pausedAt) {
                setPausedMs(pausedMs + (Date.now() - pausedAt));
                setPausedAt(null);
              } else setPausedAt(Date.now());
            }}
          />
          <Button kind="ghost" label={c.end} onPress={onEnd} />
        </>
      }
    >
      <View style={styles.timer}>
        <Text variant="label" color="textMuted">
          {title}
        </Text>
        <Text
          variant="number"
          style={styles.clock}
          accessibilityLabel={`${Math.ceil(left / 60)} minutes left`}
        >
          {`${mm}:${ss}`}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  theme: {
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.xs,
  },
  themeOn: { borderColor: color.accentGlow },
  timer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg, minHeight: 420 },
  clock: { fontSize: 88, lineHeight: 100 },
  input: {
    ...type.body,
    color: color.text,
    minHeight: 96,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: space.md,
    textAlignVertical: 'top',
  },
});
