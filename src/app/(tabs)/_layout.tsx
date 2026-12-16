import { type ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Glass } from '@/components/Glass';
import { colors } from '@/theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <EvenTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Spark' }} />
      <Tabs.Screen name="know" options={{ title: 'Crush' }} />
      <Tabs.Screen name="plans" options={{ title: 'Date' }} />
      <Tabs.Screen name="you" options={{ title: 'My Profile' }} />
    </Tabs>
  );
}

function EvenTabBar({ state, descriptors, navigateToTab, insets }: TabBarProps) {
  const bottom = Math.max(insets.bottom, 12);

  return (
    <View style={[styles.bar, { height: 64 + bottom, paddingBottom: bottom }]}>
      <Glass scheme="dark" tint={colors.deep} rim={false} style={StyleSheet.absoluteFill} />
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const title = descriptors[route.key].options.title ?? route.name;
          const focused = state.index === index;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              onPress={() => navigateToTab(route.key)}
              style={styles.tab}
            >
              <Text style={[styles.label, focused ? styles.labelOn : styles.labelOff]}>{title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingHorizontal: 16,
  },
  tab: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 17,
    fontWeight: '700',
  },
  labelOn: {
    color: colors.foam,
  },
  labelOff: {
    color: colors.mist,
  },
});
