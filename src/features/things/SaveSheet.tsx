import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { saveCopy as c } from '@/copy/learning';
import { savedRepo } from '@/data/learning';
import { thingsRepo } from '@/data/things';
import { appClock } from '@/services/clock';
import { haptic } from '@/services/haptics';
import { color, radius, space, type } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

/** Saving requires one sentence in the user's own words. The AI never writes this (CLAUDE.md). */
export function SaveSheet({ itemId }: { itemId: string }) {
  const thing = thingsRepo.find(itemId);
  const [why, setWhy] = useState('');
  const ok = why.trim().split(/\s+/).filter(Boolean).length >= 3;
  if (!thing) return null;
  return (
    <Screen
      footer={
        <>
          <Button
            label={c.cta}
            disabled={!ok}
            onPress={() => {
              savedRepo.save(thing, why, appClock);
              haptic('repLogged');
              router.back();
            }}
          />
          <Button kind="ghost" label={c.cancel} onPress={() => router.back()} />
        </>
      }
    >
      <Text variant="label" color="textMuted">
        {thing.title}
      </Text>
      <Text variant="largeTitle">{c.title}</Text>
      <Text color="textMuted">{c.body}</Text>
      <TextInput
        value={why}
        onChangeText={setWhy}
        placeholder={c.placeholder}
        placeholderTextColor={color.textFaint}
        multiline
        autoFocus
        maxLength={240}
        style={styles.input}
        accessibilityLabel={c.title}
      />
      {!ok && why.length > 0 ? (
        <Text variant="footnote" color="textMuted">
          {c.tooShort}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    ...type.body,
    color: color.text,
    minHeight: 120,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: space.md,
    textAlignVertical: 'top',
  },
});
