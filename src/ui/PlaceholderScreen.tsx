import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { color } from '@/theme/tokens';

/** Temporary screen body used until each tab's feature lands (M2+). */
export function PlaceholderScreen({ title, note }: { title: string; note: string }) {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.note}>{note}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  body: { paddingHorizontal: 20, paddingTop: 24, gap: 8 },
  title: { color: color.text, fontSize: 34, fontWeight: '600' },
  note: { color: color.textMuted, fontSize: 17 },
});
