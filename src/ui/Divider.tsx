import { StyleSheet, View } from 'react-native';

import { color } from '@/theme/tokens';

export function Divider() {
  return <View style={styles.line} />;
}

const styles = StyleSheet.create({
  line: { height: StyleSheet.hairlineWidth, backgroundColor: color.line },
});
