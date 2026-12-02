import { useLocalSearchParams } from 'expo-router';

import { StudyDetail } from '@/science/StudyDetail';

export default function StudyRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StudyDetail id={id} />;
}
