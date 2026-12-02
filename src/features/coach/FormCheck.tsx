import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { coachCopy as c } from '@/copy/coach';
import { coachRepo } from '@/data/coach';
import { SRBAI_ITEMS, type Proposal } from '@/domain/coach';
import { StudyBadge } from '@/science/StudyBadge';
import { haptic } from '@/services/haptics';
import { purchases } from '@/services/purchases';
import { color, space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Chips } from '@/ui/Chips';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

import { useCoach } from './useCoach';

type Step = 'week' | 'questions' | 'srbai' | 'proposals' | 'done';

/** Weekly form check as a short sequence of cards (FRAMEWORK §8a). */
export function FormCheck() {
  const m = useCoach();
  const [step, setStep] = useState<Step>('week');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [srbai, setSrbai] = useState<Record<string, number[]>>({});
  const [decisions, setDecisions] = useState<Record<number, 'approved' | 'declined'>>({});
  const plus = purchases.hasPlus();
  const shown = plus ? m.proposals : m.proposals.slice(0, 1);
  const steps: Step[] = [
    'week',
    'questions',
    ...(m.srbaiDue.length ? (['srbai'] as Step[]) : []),
    'proposals',
    'done',
  ];
  const idx = steps.indexOf(step);
  const titleOf = (id: string) => m.habits.find((h) => h.id === id)?.title ?? '';

  const next = () => setStep(steps[idx + 1] ?? 'done');

  const finish = () => {
    for (const h of m.srbaiDue) {
      const items = srbai[h.id];
      if (items && items.length === 4)
        coachRepo.recordSrbai(h.id, items as [number, number, number, number], m.date);
    }
    coachRepo.completeCheck(
      m.date,
      answers,
      shown.map((proposal, i) => ({ proposal, status: decisions[i] ?? 'declined' })),
    );
    haptic('proposalApproved');
    setStep('done');
  };

  const progress = (
    <View style={styles.progress}>
      {steps.slice(0, -1).map((s, i) => (
        <View key={s} style={[styles.seg, i <= idx && styles.segOn]} />
      ))}
    </View>
  );

  if (step === 'done') {
    return (
      <Screen footer={<Button label={c.finish} onPress={() => router.back()} />}>
        <Text variant="largeTitle">{c.doneTitle}</Text>
        <Text color="textMuted">{c.doneBody}</Text>
      </Screen>
    );
  }

  if (step === 'week') {
    return (
      <Screen footer={<Button label={c.next} onPress={next} />}>
        {progress}
        <Text variant="label" color="textMuted">
          {c.weekTitle(m.weekNumber)}
        </Text>
        {m.summary.current.habits
          .filter((w) => w.target > 0)
          .map((w) => (
            <Card key={w.habitId}>
              <Text variant="headline">{titleOf(w.habitId)}</Text>
              <Text color="textMuted">{c.weekLine(w.done, w.target)}</Text>
            </Card>
          ))}
        <Text>{c.weeksOn(m.summary.weeksOnTarget)}</Text>
        <Text variant="footnote" color="textMuted">
          {c.note}
        </Text>
      </Screen>
    );
  }

  if (step === 'questions') {
    return (
      <Screen footer={<Button label={c.next} onPress={next} />}>
        {progress}
        <Text variant="title1">{c.q1}</Text>
        <Chips
          options={c.q1Options}
          selected={answers.q1 ? [answers.q1] : []}
          onToggle={(v) => setAnswers({ ...answers, q1: v })}
        />
        <Text variant="title1">{c.q2}</Text>
        <Chips
          options={c.q2Options}
          selected={answers.q2 ? [answers.q2] : []}
          onToggle={(v) => setAnswers({ ...answers, q2: v })}
        />
      </Screen>
    );
  }

  if (step === 'srbai') {
    const complete = m.srbaiDue.every((h) => (srbai[h.id] ?? []).filter(Boolean).length === 4);
    return (
      <Screen footer={<Button label={c.next} disabled={!complete} onPress={next} />}>
        {progress}
        <Text variant="title1">{c.srbaiTitle}</Text>
        <Text variant="footnote" color="textMuted">
          {c.srbaiScale}
        </Text>
        <StudyBadge id="HB03" />
        {m.srbaiDue.map((h) => (
          <Card key={h.id}>
            <Text variant="headline">{c.srbaiLead(h.title)}</Text>
            {SRBAI_ITEMS.map((item, i) => (
              <View key={item} style={styles.item}>
                <Text variant="callout" color="textMuted">
                  {item}
                </Text>
                <Chips
                  options={[1, 2, 3, 4, 5, 6, 7].map((n) => ({
                    value: String(n),
                    label: String(n),
                  }))}
                  selected={srbai[h.id]?.[i] ? [String(srbai[h.id]![i])] : []}
                  onToggle={(v) => {
                    const arr = [...(srbai[h.id] ?? [0, 0, 0, 0])];
                    arr[i] = Number(v);
                    setSrbai({ ...srbai, [h.id]: arr });
                  }}
                />
              </View>
            ))}
          </Card>
        ))}
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label={c.finish} onPress={finish} />}>
      {progress}
      <Text variant="title1">{c.proposalsTitle}</Text>
      {!plus && m.proposals.length ? <Text color="textMuted">{c.plusLine}</Text> : null}
      {shown.length === 0 ? <Text color="textMuted">{c.noProposals}</Text> : null}
      {shown.map((p: Proposal, i) => {
        const d = decisions[i];
        return (
          <Card key={`${p.habitId}-${p.kind}`}>
            <Text variant="headline">{c.change(p, titleOf(p.habitId))}</Text>
            <Text color="textMuted">{c.reasons[p.reason]}</Text>
            {p.studyIds.map((id) => (
              <StudyBadge key={id} id={id} />
            ))}
            {plus ? (
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Button
                    kind={d === 'approved' ? 'primary' : 'secondary'}
                    label={c.approve}
                    onPress={() => setDecisions({ ...decisions, [i]: 'approved' })}
                  />
                </View>
                <View style={styles.flex}>
                  <Button
                    kind="ghost"
                    label={c.edit}
                    onPress={() =>
                      router.push({ pathname: '/habit/[id]', params: { id: p.habitId } })
                    }
                  />
                </View>
                <View style={styles.flex}>
                  <Button
                    kind={d === 'declined' ? 'primary' : 'ghost'}
                    label={c.notNow}
                    onPress={() => setDecisions({ ...decisions, [i]: 'declined' })}
                  />
                </View>
              </View>
            ) : (
              <Button kind="secondary" label={c.seePlus} onPress={() => router.push('/paywall')} />
            )}
          </Card>
        );
      })}
      <Text variant="footnote" color="textMuted">
        {c.note}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 3, borderRadius: 2, backgroundColor: color.surface },
  segOn: { backgroundColor: color.accentGlow },
  item: { gap: space.xs, marginTop: space.sm },
  row: { flexDirection: 'row', gap: space.xs },
  flex: { flex: 1 },
});
