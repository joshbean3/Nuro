import { useLocalSearchParams } from 'expo-router';

import { SaveSheet } from '@/features/library/SaveSheet';

export default function SaveRoute() {
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  return <SaveSheet itemId={itemId} />;
}
