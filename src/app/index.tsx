import { Redirect } from 'expo-router';
import { useSea } from '@/state/sea';

export default function Index() {
  const { loggedIn, introSeen } = useSea();
  if (!loggedIn) {
    return null;
  }
  return <Redirect href={introSeen ? '/(tabs)' : '/intro'} />;
}
