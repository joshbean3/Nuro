import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { color, space } from '@/theme/tokens';

type Props = {
  children: ReactNode;
  /** Pinned to the bottom, above the tab bar (thumb zone). */
  footer?: ReactNode;
  scroll?: boolean;
};

export function Screen({ children, footer, scroll = true }: Props) {
  const body = <View style={styles.body}>{children}</View>;
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll}>{body}</ScrollView>
      ) : (
        <View style={styles.flex}>{body}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  flex: { flex: 1 },
  scroll: { paddingBottom: space.xxl },
  body: { paddingHorizontal: space.screen, paddingTop: space.xl, gap: space.lg },
  footer: { paddingHorizontal: space.screen, paddingBottom: space.lg, paddingTop: space.sm },
});
