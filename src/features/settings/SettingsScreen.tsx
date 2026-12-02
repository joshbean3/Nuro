import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { REMINDER_TIMES, settingsCopy as c } from '@/copy/settings';
import { useDbVersion } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { addDays, today } from '@/domain/time';
import { deleteAllData, settingsRepo } from '@/data/settings';
import { appClock, devOffsetDays, devShiftDays } from '@/services/clock';
import { shareExport } from '@/services/exportData';
import { setHapticsEnabled } from '@/services/haptics';
import {
  cancelReminders,
  requestReminderPermission,
  scheduleDailyReminder,
} from '@/services/notifications';
import { space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Chips } from '@/ui/Chips';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { Toggle } from '@/ui/Toggle';

export function SettingsScreen() {
  const version = useDbVersion();
  const s = useMemo(
    () => ({
      haptics: settingsRepo.get('hapticsEnabled'),
      reminder: settingsRepo.get('reminderEnabled'),
      time: settingsRepo.get('reminderTime'),
      version,
    }),
    [version],
  );
  const [offset, setOffset] = useState(devOffsetDays());

  const applyReminder = async (enabled: boolean, time: string) => {
    if (enabled) {
      const ok = await requestReminderPermission();
      if (!ok) {
        Alert.alert(c.permissionDenied);
        settingsRepo.set('reminderEnabled', false);
        return;
      }
      const next = habitsRepo.active()[0]?.title ?? null;
      await scheduleDailyReminder(time, c.reminderBody(next));
    } else {
      await cancelReminders();
    }
    settingsRepo.set('reminderEnabled', enabled);
    settingsRepo.set('reminderTime', time);
  };

  const shift = (n: number) => {
    devShiftDays(n);
    setOffset(devOffsetDays());
    settingsRepo.set('hapticsEnabled', settingsRepo.get('hapticsEnabled')); // triggers re-render everywhere
  };

  const seedHistory = () => {
    const d = today(appClock);
    const tz = appClock.timeZone();
    habitsRepo.active().forEach((h, i) => {
      for (let day = 1; day <= 21; day++) {
        if ((day + i) % 3 !== 0)
          logsRepo.insertAt(h.id, addDays(d, -day), tz, i === 0 && day % 7 === 0);
      }
    });
  };

  return (
    <Screen footer={<Button kind="secondary" label={c.close} onPress={() => router.back()} />}>
      <Text variant="largeTitle" accessibilityRole="header">
        {c.title}
      </Text>

      <Card>
        <Text variant="label" color="textMuted">
          {c.reminders}
        </Text>
        <Toggle
          label={c.reminderOn}
          value={s.reminder}
          onChange={(v) => void applyReminder(v, s.time)}
        />
        {s.reminder ? (
          <Chips
            options={REMINDER_TIMES.map((t) => ({ value: t, label: t }))}
            selected={[s.time]}
            onToggle={(t) => void applyReminder(true, t)}
          />
        ) : null}
        <Text variant="footnote" color="textMuted">
          {c.reminderHelp}
        </Text>
      </Card>

      <Card>
        <Text variant="label" color="textMuted">
          {c.feel}
        </Text>
        <Toggle
          label={c.haptics}
          value={s.haptics}
          onChange={(v) => {
            setHapticsEnabled(v);
            settingsRepo.set('hapticsEnabled', v);
          }}
        />
      </Card>

      <Card>
        <Text variant="label" color="textMuted">
          {c.data}
        </Text>
        <Text variant="footnote" color="textMuted">
          {c.dataHelp}
        </Text>
        <View style={styles.buttons}>
          <Button kind="secondary" label={c.export} onPress={() => void shareExport()} />
          <Button
            kind="ghost"
            label={c.deleteAll}
            onPress={() =>
              Alert.alert(c.deleteTitle, c.deleteBody, [
                { text: c.cancel, style: 'cancel' },
                { text: c.confirmDelete, style: 'destructive', onPress: () => deleteAllData() },
              ])
            }
          />
        </View>
      </Card>

      <Card>
        <Text variant="label" color="textMuted">
          {c.about}
        </Text>
        <Text variant="footnote" color="textMuted">
          {c.aboutBody}
        </Text>
        <Text variant="label" color="textMuted">
          {c.mapCaption}
        </Text>
      </Card>

      {__DEV__ ? (
        <Card>
          <Text variant="label" color="textMuted">
            {c.dev}
          </Text>
          <Text>{c.devShift(offset)}</Text>
          <View style={styles.buttons}>
            <Button kind="secondary" label={c.plusDay} onPress={() => shift(1)} />
            <Button kind="secondary" label={c.plusWeek} onPress={() => shift(7)} />
            <Button kind="ghost" label={c.resetClock} onPress={() => shift(-offset)} />
            <Button kind="ghost" label={c.seedHistory} onPress={seedHistory} />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ buttons: { gap: space.sm } });
