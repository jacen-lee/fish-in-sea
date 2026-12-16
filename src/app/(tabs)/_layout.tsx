import { type ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Glass } from '@/components/Glass';
import { Icon, type IconName } from '@/components/Icon';
import { PressableScale } from '@/components/Motion';
import { select } from '@/logic/haptics';
import { useSea } from '@/state/sea';
import { colors, radius, space } from '@/theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const icons: Record<string, IconName> = {
  index: 'spark',
  know: 'heart',
  plans: 'calendar',
  you: 'user',
};

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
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

function FloatingTabBar({ state, descriptors, navigateToTab, insets }: TabBarProps) {
  const { social } = useSea();
  const bottom = Math.max(insets.bottom, space.md);

  return (
    <View style={[styles.wrap, { paddingBottom: bottom }]}>
      <Glass scheme="dark" tint={colors.deep} style={styles.bar}>
        {state.routes.map((route, index) => {
          const title = descriptors[route.key].options.title ?? route.name;
          const focused = state.index === index;
          const badge = route.name === 'plans' ? social.unreadMessages : 0;
          return (
            <PressableScale
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={badge > 0 ? `${title}, ${badge} unread` : title}
              accessibilityState={{ selected: focused }}
              haptic={false}
              scaleTo={0.92}
              onPress={() => {
                select();
                navigateToTab(route.key);
              }}
              style={styles.tab}
            >
              {focused ? (
                <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)} style={styles.active}>
                  <Glass interactive scheme="dark" tint={colors.coral} style={styles.activeGlass} />
                </Animated.View>
              ) : null}
              <View>
                <Icon name={icons[route.name] ?? 'spark'} size={22} color={focused ? colors.foam : colors.mist} />
                {badge > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeLabel}>{badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.label, focused ? styles.labelOn : styles.labelOff]} numberOfLines={1}>
                {title}
              </Text>
            </PressableScale>
          );
        })}
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    backgroundColor: colors.sea,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 66,
    padding: 5,
    borderRadius: radius.pill,
  },
  tab: {
    flex: 1,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  active: {
    ...StyleSheet.absoluteFill,
  },
  activeGlass: {
    flex: 1,
    borderRadius: radius.pill,
    opacity: 0.9,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
  labelOn: {
    color: colors.foam,
  },
  labelOff: {
    color: colors.mist,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coral,
    borderWidth: 1.5,
    borderColor: colors.deep,
  },
  badgeLabel: {
    color: colors.foam,
    fontSize: 10,
    fontWeight: '700',
  },
});
