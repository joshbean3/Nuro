import { router } from 'expo-router';
import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, View } from 'react-native';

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
import { Text } from '@/ui/Text';

import { ArticleBox } from './boxes/ArticleBox';
import { NewsletterBox } from './boxes/NewsletterBox';
import { VideoBox } from './boxes/VideoBox';

const FULL: Record<ThingKind, (p: { item: ThingItem }) => React.JSX.Element> = {
  video: VideoBox,
  newsletter: NewsletterBox,
  article: ArticleBox,
};

export function useThings() {
  return useDbQuery(() => {
    const date = today(appClock);
    return {
      date,
      items: thingsRepo.itemsOn(date),
      done: thingsRepo.doneOn(date),
      interests: settingsRepo.get('interests'),
    };
  });
}

/**
 * Today's 3 on the Today screen (FRAMEWORK §9, DECISIONS 021): three compact boxes, all visible
 * at once; tapping one expands it to the full item. One open at a time.
 */
export function ThingsSection({ showLabel = true }: { showLabel?: boolean }) {
  const m = useThings();
  const status = useCurationStatus((s) => s.status);
  const [open, setOpen] = useState<ThingKind | null>(null);
  const [tuning, setTuning] = useState(false);
  const byKind = new Map(m.items.map((i) => [i.kind, i]));

  const toggle = (kind: ThingKind) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(open === kind ? null : kind);
  };

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        {showLabel ? (
          <Text variant="label" color="textMuted" accessibilityRole="header">
            {c.label}
          </Text>
        ) : (
          <View />
        )}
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
        <Text variant="footnote" color="textMuted">
          {c.unconfigured}
        </Text>
      ) : null}

      {THING_KINDS.map((kind) => {
        const item = byKind.get(kind);
        if (!item) {
          return (
            <EmptyRow
              key={kind}
              kind={kind}
              loading={status === 'loading'}
              hideRetry={status === 'unconfigured'}
            />
          );
        }
        const isOpen = open === kind;
        const done = m.done.includes(item.id);
        const saved = savedRepo.isSaved(item.id);
        const Full = FULL[kind];
        return (
          <View key={kind} style={[styles.box, isOpen && styles.boxOpen]}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen, checked: done }}
              accessibilityLabel={`${c.kind[kind]}: ${item.title}, ${item.source}${done ? ', done' : ''}`}
              accessibilityHint={c.openHint}
              onPress={() => toggle(kind)}
              style={styles.summary}
            >
              <View style={styles.flex}>
                <Text variant="label" color={done ? 'textMuted' : 'accentGlow'}>
                  {`${c.kind[kind]}${item.minutes ? ` · ${c.minutes(item.minutes, kind)}` : ''}${done ? ` · ${c.doneMark}` : ''}`}
                </Text>
                <Text
                  variant="headline"
                  color={done ? 'textMuted' : 'text'}
                  numberOfLines={isOpen ? undefined : 2}
                >
                  {item.title}
                </Text>
                <Text variant="footnote" color="textMuted" numberOfLines={1}>
                  {item.source}
                </Text>
              </View>
              <Text variant="title2" color="textMuted" accessibilityElementsHidden>
                {isOpen ? '−' : '+'}
              </Text>
            </Pressable>

            {isOpen ? (
              <View style={styles.detail}>
                <Full item={item} />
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
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function EmptyRow({
  kind,
  loading,
  hideRetry,
}: {
  kind: ThingKind;
  loading: boolean;
  hideRetry: boolean;
}) {
  return (
    <View
      style={[styles.box, styles.empty]}
      accessible
      accessibilityLabel={loading ? c.loading : c.missing(kind)}
    >
      <View style={styles.flex}>
        <Text variant="label" color="textMuted">
          {c.kind[kind]}
        </Text>
        <Text variant="footnote" color="textMuted">
          {loading ? c.loading : c.missing(kind)}
        </Text>
      </View>
      {!loading && !hideRetry ? (
        <Button
          kind="ghost"
          label={c.retry}
          onPress={() => void ensureTodaysThings({ force: true })}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  box: { borderRadius: radius.md, borderWidth: 1, borderColor: color.line, overflow: 'hidden' },
  boxOpen: { borderColor: color.accentGlowDim },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    minHeight: 64,
  },
  detail: { paddingHorizontal: space.md, paddingBottom: space.md, gap: space.sm },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    borderStyle: 'dashed',
    gap: space.sm,
  },
  row: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1, gap: 2 },
});
