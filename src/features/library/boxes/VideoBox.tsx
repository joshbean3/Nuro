import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { thingsCopy as c } from '@/copy/things';
import type { ThingItem } from '@/domain/things/contract';
import { color, radius, space } from '@/theme/tokens';
import { Text } from '@/ui/Text';

/**
 * Video box: a 16:9 thumbnail that becomes an inline YouTube player on tap. One WebView at a
 * time, created only when played, keeps the Library light. Privacy-enhanced embed domain.
 */
export function VideoBox({ item }: { item: ThingItem }) {
  const [playing, setPlaying] = useState(false);
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#000;height:100vh}iframe{border:0;width:100vw;height:100vh}</style></head><body><iframe src="https://www.youtube-nocookie.com/embed/${item.embedId}?playsinline=1&autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></body></html>`;

  return (
    <View style={styles.frame}>
      {playing && item.embedId ? (
        <WebView
          source={{ html, baseUrl: 'https://nuro.app' }}
          style={styles.fill}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo
          javaScriptEnabled
          originWhitelist={['https://*']}
          accessibilityLabel={`Video player: ${item.title}`}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${c.play}: ${item.title}, ${item.source}`}
          onPress={() => setPlaying(true)}
          style={styles.fill}
        >
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.fill} resizeMode="cover" />
          ) : null}
          <View style={styles.scrim} />
          <View style={styles.play}>
            <View style={styles.triangle} />
          </View>
          {item.minutes ? (
            <View style={styles.duration}>
              <Text variant="label" color="text">
                {c.minutes(item.minutes, 'video')}
              </Text>
            </View>
          ) : null}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    aspectRatio: 16 / 9,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: color.surface,
  },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: color.bg,
    opacity: 0.25,
  },
  play: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    marginTop: -32,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: color.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  triangle: {
    marginLeft: 5,
    width: 0,
    height: 0,
    borderTopWidth: 11,
    borderBottomWidth: 11,
    borderLeftWidth: 18,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: color.onAccent,
  },
  duration: {
    position: 'absolute',
    right: space.sm,
    bottom: space.sm,
    backgroundColor: color.bg,
    borderRadius: radius.sm,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
  },
});
