import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { INTERESTS } from '@/copy/learning';
import { thingsCopy as c } from '@/copy/things';
import { useDbQuery } from '@/data/changes';
import { cardsRepo, savedRepo } from '@/data/learning';
import { settingsRepo } from '@/data/settings';
import { thingsRepo } from '@/data/things';
import { canAddCard } from '@/domain/plus';
import { THING_KINDS, type ThingItem, type ThingKind } from '@/domain/things/contract';
import { today } from '@/domain/time';
import { appClock } from '@/services/clock';
import { ensureTodaysThings, useCurationStatus } from '@/services/curation';
import { haptic } from '@/services/haptics';
import { purchases } from '@/services/purchases';
import { color, radius, space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Chips } from '@/ui/Chips';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

import { ArticleBox } from './boxes/ArticleBox';
import { NewsletterBox } from './boxes/NewsletterBox';
import { VideoBox } from './boxes/VideoBox';

export function useLibrary() {
  return useDbQuery(() => {
    const date = today(appClock);
    return {
      date,
      items: thingsRepo.itemsOn(date),
      done: thingsRepo.doneOn(date),
      saved: savedRepo.all(),
      interests: settingsRepo.get('interests'),
    };
  });
}

const BOX: Record<ThingKind, (p: { item: ThingItem }) => React.JSX.Element> = {
  video: VideoBox,
  newsletter: NewsletterBox,
  article: ArticleBox,
};

export function LibraryScreen() {
  const m = useLibrary();
  const status = useCurationStatus((s) => s.status);
  const [tuning, setTuning] = useState(false);
  const byKind = new Map(m.items.map((i) => [i.kind, i]));
  const allDone =
    m.items.length === THING_KINDS.length && m.items.every((i) => m.done.includes(i.id));

  return (
    <Screen>
      <Text variant="label" color="textMuted">
        {c.label}
      </Text>
      <Text variant="largeTitle" accessibilityRole="header">
        {allDone ? c.doneAll : c.title}
      </Text>
      <View style={styles.row}>
        <Text variant="footnote" color="textMuted" style={styles.flex}>
          {c.curatorNote}
        </Text>
        <Button kind="ghost" label={c.tune} onPress={() => setTuning(!tuning)} />
      </View>

      {tuning ? (
        <Card>
          <Text variant="headline">{c.tuneTitle}</Text>
          <Text variant="footnote" color="textMuted">
            {c.tuneBody}
          </Text>
          <Chips
            options={INTERESTS}
            selected={m.interests}
            onToggle={(v) =>
              settingsRepo.set(
                'interests',
                m.interests.includes(v) ? m.interests.filter((x) => x !== v) : [...m.interests, v],
              )
            }
          />
          <Button kind="secondary" label={c.tuneDone} onPress={() => setTuning(false)} />
        </Card>
      ) : null}

      {status === 'unconfigured' && m.items.length === 0 ? (
        <Card>
          <Text color="textMuted">{c.unconfigured}</Text>
        </Card>
      ) : null}

      {THING_KINDS.map((kind) => {
        const item = byKind.get(kind);
        if (!item)
          return (
            <EmptySlot
              key={kind}
              kind={kind}
              loading={status === 'loading'}
              hideRetry={status === 'unconfigured'}
            />
          );
        const Box = BOX[kind];
        const done = m.done.includes(item.id);
        const saved = savedRepo.isSaved(item.id);
        return (
          <View key={kind} style={[styles.slot, done && styles.dim]}>
            <Text variant="label" color="accentGlow">
              {c.kind[kind]}
            </Text>
            <Box item={item} />
            {item.why ? (
              <Text variant="hand" color="textMuted">
                {item.why}
              </Text>
            ) : null}
            <View style={styles.row}>
              <View style={styles.flex}>
                <Button
                  kind={done ? 'ghost' : 'secondary'}
                  label={done ? c.doneMark : c.done}
                  disabled={done}
                  onPress={() => {
                    thingsRepo.markDone(item.id, m.date);
                    haptic('thingDone');
                  }}
                />
              </View>
              <View style={styles.flex}>
                <Button
                  kind="ghost"
                  label={saved ? c.saved : c.save}
                  disabled={saved}
                  onPress={() =>
                    canAddCard(purchases.hasPlus(), cardsRepo.count())
                      ? router.push({ pathname: '/save/[itemId]', params: { itemId: item.id } })
                      : router.push('/paywall')
                  }
                />
              </View>
            </View>
          </View>
        );
      })}

      <Text variant="hand" color="textMuted">
        {c.cap}
      </Text>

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

function EmptySlot({
  kind,
  loading,
  hideRetry,
}: {
  kind: ThingKind;
  loading: boolean;
  hideRetry: boolean;
}) {
  return (
    <View style={styles.slot}>
      <Text variant="label" color="accentGlow">
        {c.kind[kind]}
      </Text>
      <View
        style={[styles.placeholder, kind === 'video' && styles.placeholderVideo]}
        accessible
        accessibilityLabel={loading ? c.loading : c.missing(kind)}
      >
        <Text variant="callout" color="textMuted" style={styles.center}>
          {loading ? c.loading : c.missing(kind)}
        </Text>
        {!loading && !hideRetry ? (
          <Button
            kind="ghost"
            label={c.retry}
            onPress={() => void ensureTodaysThings({ force: true })}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { gap: space.sm, marginTop: space.sm },
  dim: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  placeholder: {
    minHeight: 140,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: color.line,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    gap: space.sm,
  },
  placeholderVideo: { aspectRatio: 16 / 9, minHeight: undefined },
  saved: { gap: 2, paddingVertical: space.xs },
});
