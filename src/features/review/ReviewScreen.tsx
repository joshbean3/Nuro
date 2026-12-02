import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { reviewCopy as c } from '@/copy/learning';
import { useDbQuery } from '@/data/changes';
import { cardsRepo, savedRepo } from '@/data/learning';
import { todaysQueue } from '@/domain/review';
import { today } from '@/domain/time';
import { appClock } from '@/services/clock';
import { space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

/** Review tab (DECISIONS 021): today's recall queue and everything saved. */
export function ReviewScreen() {
  const m = useDbQuery(() => {
    const date = today(appClock);
    return {
      due: todaysQueue(cardsRepo.all(), appClock.now(), cardsRepo.doneToday(date)).length,
      saved: savedRepo.all(),
    };
  });

  return (
    <Screen>
      <Text variant="largeTitle" accessibilityRole="header">
        {c.title}
      </Text>
      <Text color="textMuted">{c.sub}</Text>
      {m.saved.length ? (
        <Card>
          <Text variant="title2">{m.due ? c.count(m.due) : c.none}</Text>
          {m.due ? (
            <Button label={c.start(m.due)} onPress={() => router.push('/review-session')} />
          ) : null}
        </Card>
      ) : (
        <Card>
          <Text color="textMuted">{c.noSaved}</Text>
        </Card>
      )}
      {m.saved.length ? (
        <>
          <Text variant="label" color="textMuted">
            {c.savedTitle}
          </Text>
          {m.saved.map((s) => (
            <View key={s.id} style={styles.saved}>
              <Text variant="headline">{s.title}</Text>
              <Text variant="callout" color="textMuted">
                {s.why}
              </Text>
            </View>
          ))}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ saved: { gap: 2, paddingVertical: space.xs } });
