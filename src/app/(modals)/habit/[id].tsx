import { useLocalSearchParams } from 'expo-router';

import { HabitEditor } from '@/features/practice/HabitEditor';

export default function HabitRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <HabitEditor id={id} />;
}
