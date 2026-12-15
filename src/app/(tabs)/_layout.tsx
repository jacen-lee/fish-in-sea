import { Tabs } from 'expo-router';
import { colors } from '@/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.foam,
        tabBarInactiveTintColor: colors.mist,
        tabBarStyle: {
          backgroundColor: colors.deep,
          borderTopColor: '#0C3A46',
        },
        tabBarIcon: () => null,
        tabBarIconStyle: { display: 'none', width: 0, height: 0 },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Open Sea' }} />
      <Tabs.Screen name="know" options={{ title: 'Crush' }} />
      <Tabs.Screen name="nearby" options={{ title: 'Nearby' }} />
      <Tabs.Screen name="plans" options={{ title: 'Dates' }} />
      <Tabs.Screen name="you" options={{ title: 'About Me' }} />
    </Tabs>
  );
}
