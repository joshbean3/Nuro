import { Image, Pressable, StyleSheet, View } from 'react-native';

import { thingsCopy as c } from '@/copy/things';
import type { ThingItem } from '@/domain/things/contract';
import { openInReader } from '@/services/reader';
import { color, radius, space } from '@/theme/tokens';
import { Text } from '@/ui/Text';

/** Newsletter box: an inverted "paper" panel, like a post opened from a publication. */
export function NewsletterBox({ item }: { item: ThingItem }) {
  const initial = item.source.trim().charAt(0).toUpperCase() || 'S';
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${c.read}: ${item.title}, from ${item.source}`}
      onPress={() => openInReader(item.url)}
      style={({ pressed }) => [styles.paper, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.masthead}>
        <View style={styles.avatar}>
          <Text variant="headline" color="text">
            {initial}
          </Text>
        </View>
        <View style={styles.flex}>
          <Text variant="headline" color="onAccent" numberOfLines={1}>
            {item.source}
          </Text>
          {item.author && item.author !== item.source ? (
            <Text variant="footnote" color="onAccent" numberOfLines={1} style={styles.dim}>
              {item.author}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.rule} />
      <Text variant="title2" color="onAccent">
        {item.title}
      </Text>
      {item.description ? (
        <Text variant="callout" color="onAccent" numberOfLines={3} style={styles.dim}>
          {item.description}
        </Text>
      ) : null}
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
      ) : null}
      <Text variant="label" color="onAccent" style={styles.dim}>
        {[c.minutes(item.minutes, 'newsletter'), c.free].filter(Boolean).join(' · ')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  paper: { backgroundColor: color.text, borderRadius: radius.md, padding: space.lg, gap: space.sm },
  masthead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: color.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  rule: { height: 1, backgroundColor: color.bg, opacity: 0.15 },
  dim: { opacity: 0.7 },
  image: { aspectRatio: 2, borderRadius: radius.sm, marginTop: space.xs },
});
