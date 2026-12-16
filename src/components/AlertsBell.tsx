import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/Motion';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export function AlertsBell() {
  const { social } = useSea();
  const count = social.unreadAlerts;
  const { top } = useSafeAreaInsets();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? `Alerts, ${count} new` : 'Alerts'}
      onPress={() => router.push('/alerts')}
      style={[styles.wrap, { top: top + 8 }]}
    >
      <Glass interactive scheme="dark" tint={colors.sea} style={styles.button}>
        <Icon name="bell" size={20} />
      </Glass>
      {count > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>{count > 9 ? '9+' : count}</Text>
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 20,
    zIndex: 5,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coral,
  },
  badgeLabel: {
    color: colors.foam,
    fontSize: 11,
    fontWeight: '700',
  },
});
