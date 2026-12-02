import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { reviewCopy as c } from '@/copy/learning';
import { cardsRepo } from '@/data/learning';
import { todaysQueue, type ReviewCard, type ReviewGrade } from '@/domain/review';
import { today } from '@/domain/time';
import { appClock } from '@/services/clock';
import { haptic } from '@/services/haptics';
import { color, radius, space, type } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

/** Question first, answer typed before reveal [SR07], then an FSRS grade. Ends with "done for today". */
export function ReviewSession() {
  const [queue] = useState<ReviewCard[]>(() =>
    todaysQueue(cardsRepo.all(), appClock.now(), cardsRepo.doneToday(today(appClock))),
  );
  const [i, setI] = useState(0);
  const [attempt, setAttempt] = useState('');
  const [revealed, setRevealed] = useState(false);
  const card = queue[i];

  const gradeIt = (g: ReviewGrade) => {
    if (!card) return;
    cardsRepo.grade(card, g, appClock);
    haptic('select');
    setI(i + 1);
    setAttempt('');
    setRevealed(false);
  };

  if (!card) {
    return (
      <Screen footer={<Button label={c.close} onPress={() => router.back()} />}>
        <Text variant="largeTitle">{queue.length ? c.done(queue.length) : c.none}</Text>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        revealed ? (
          <View style={styles.grades}>
            {(['again', 'hard', 'good', 'easy'] as const).map((g) => (
              <View key={g} style={styles.flex}>
                <Button
                  kind={g === 'good' ? 'primary' : 'secondary'}
                  label={c.grades[g]}
                  onPress={() => gradeIt(g)}
                />
              </View>
            ))}
          </View>
        ) : (
          <Button
            label={c.reveal}
            onPress={() => {
              haptic('cardFlip');
              setRevealed(true);
            }}
          />
        )
      }
    >
      <Text variant="label" color="textMuted">{`${i + 1} / ${queue.length}`}</Text>
      <View style={styles.progress}>
        <View style={[styles.bar, { width: `${(i / queue.length) * 100}%` }]} />
      </View>
      <Text variant="title1">{card.prompt}</Text>
      <Text variant="footnote" color="textMuted">
        {c.typeFirst}
      </Text>
      <TextInput
        value={attempt}
        onChangeText={setAttempt}
        placeholder={c.placeholder}
        placeholderTextColor={color.textFaint}
        multiline
        editable={!revealed}
        style={styles.input}
        accessibilityLabel={c.placeholder}
      />
      {revealed ? (
        <Card>
          <Text variant="label" color="textMuted">
            {c.yours}
          </Text>
          <Text variant="title2">{card.answer}</Text>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grades: { flexDirection: 'row', gap: space.xs },
  flex: { flex: 1 },
  progress: { height: 3, backgroundColor: color.surface, borderRadius: 2 },
  bar: { height: 3, backgroundColor: color.accentGlow, borderRadius: 2 },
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
