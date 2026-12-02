import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { plusCopy as c } from '@/copy/plus';
import { purchases, type PlanId } from '@/services/purchases';
import { color, radius, space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Text } from '@/ui/Text';

/**
 * Soft paywall: dismissible from the first frame, billed amount largest, no trial toggle,
 * no countdowns, no confirmshaming (review doc §16).
 */
export function Paywall({ onDone }: { onDone: () => void }) {
  const [plan, setPlan] = useState<PlanId>('annual');

  const buy = async () => {
    const res = await purchases.purchase(plan);
    if (res.ok) onDone();
    else Alert.alert(c.storeNotReady);
  };

  return (
    <View style={styles.wrap}>
      <Text variant="largeTitle">{c.title}</Text>
      <Text color="textMuted">{c.sub}</Text>
      <View style={styles.benefits}>
        {c.benefits.map((b) => (
          <Text key={b}>{`·  ${b}`}</Text>
        ))}
      </View>
      <Option
        selected={plan === 'annual'}
        onSelect={setPlan}
        id="annual"
        name={c.annual}
        price={c.annualPrice}
        note={c.annualNote}
      />
      <Option
        selected={plan === 'monthly'}
        onSelect={setPlan}
        id="monthly"
        name={c.monthly}
        price={c.monthlyPrice}
        note={c.monthlyNote}
      />
      <Button label={plan === 'annual' ? c.start : c.subscribe} onPress={() => void buy()} />
      <Button kind="secondary" label={c.notNow} onPress={onDone} />
      <Button
        kind="ghost"
        label={c.restore}
        onPress={() => void purchases.restore().then((ok) => ok && onDone())}
      />
      <Text variant="footnote" color="textFaint">
        {c.terms}
      </Text>
    </View>
  );
}

type OptionProps = {
  id: PlanId;
  name: string;
  price: string;
  note: string;
  selected: boolean;
  onSelect: (id: PlanId) => void;
};

function Option({ id, name, price, note, selected, onSelect }: OptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={() => onSelect(id)}
      style={[styles.option, selected && styles.selected]}
    >
      <Text variant="label" color="textMuted">
        {name}
      </Text>
      <Text variant="title2">{price}</Text>
      <Text variant="footnote" color="textMuted">
        {note}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.lg },
  benefits: { gap: space.xs },
  option: {
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: 2,
  },
  selected: { borderColor: color.accentGlow },
});
