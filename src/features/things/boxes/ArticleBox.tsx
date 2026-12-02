import { Image, Pressable, StyleSheet, View } from 'react-native';

import { thingsCopy as c } from '@/copy/things';
import type { ThingItem } from '@/domain/things/contract';
import { openInReader } from '@/services/reader';
import { color, radius, space } from '@/theme/tokens';
import { Text } from '@/ui/Text';

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** Article box: image-led link preview with site, title and excerpt; opens in the reader. */
export function ArticleBox({ item }: { item: ThingItem }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${c.read}: ${item.title}, ${item.source}`}
      onPress={() => openInReader(item.url)}
      style={({ pressed }) => [styles.box, pressed && { opacity: 0.85 }]}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
      ) : null}
      <View style={styles.body}>
        <Text variant="label" color="textMuted" numberOfLines={1}>
          {`${item.source} · ${domainOf(item.url)}`}
        </Text>
        <Text variant="title2">{item.title}</Text>
        {item.description ? (
          <Text variant="callout" color="textMuted" numberOfLines={3}>
            {item.description}
          </Text>
        ) : null}
        <Text variant="label" color="textMuted">
          {[c.minutes(item.minutes, 'article'), c.free].filter(Boolean).join(' · ')}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.bg,
  },
  image: { aspectRatio: 1.91 },
  body: { padding: space.lg, gap: space.sm },
});
