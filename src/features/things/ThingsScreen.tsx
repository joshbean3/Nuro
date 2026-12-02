import { thingsCopy as c } from '@/copy/things';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

import { ThingsSection, useThings } from './ThingsSection';

/** 3 Things tab (DECISIONS 021): the same three boxes as on Today, on their own page. */
export function ThingsScreen() {
  const m = useThings();
  const allDone = m.items.length === 3 && m.items.every((i) => m.done.includes(i.id));
  return (
    <Screen>
      <Text variant="label" color="textMuted">
        {c.label}
      </Text>
      <Text variant="largeTitle" accessibilityRole="header">
        {allDone ? c.doneAll : c.title}
      </Text>
      <Text color="textMuted">{c.pageSub}</Text>
      <ThingsSection showLabel={false} />
      <Text variant="hand" color="textMuted">
        {c.cap}
      </Text>
    </Screen>
  );
}
