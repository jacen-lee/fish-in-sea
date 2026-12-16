import { useEffect } from 'react';
import { router, type Href } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Glass } from '@/components/Glass';
import { Icon, type IconName } from '@/components/Icon';
import { PressableScale, Reveal } from '@/components/Motion';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { BackBar, BackHeader } from '@/components/ui';
import { formatWhen } from '@/logic/time';
import { useSea } from '@/state/sea';
import type { AlertKind } from '@/state/useSocial';
import { colors, radius, space, type } from '@/theme';

const icons: Record<AlertKind, IconName> = {
  match: 'heart',
  sawme: 'spark',
  message: 'chat',
  plan: 'calendar',
  safety: 'shield',
};

export default function AlertsScreen() {
  const { social } = useSea();
  const { markAlertsRead } = social;

  useEffect(() => () => markAlertsRead(), [markAlertsRead]);

  function open(kind: AlertKind, personId?: string) {
    if (!personId) {
      router.push('/legal/safety');
      return;
    }
    router.push((kind === 'message' ? `/chat/${personId}` : `/person/${personId}`) as Href);
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <BackBar />
      <ScrollView contentContainerStyle={styles.page} contentInsetAdjustmentBehavior="never">
        <BackHeader title="Alerts" />
        <Text style={styles.note}>
          These show inside the app. Push notifications on a locked phone need a server.
        </Text>
        {social.alerts.length === 0 ? (
          <EmptyState icon="bell" title="No alerts yet" body="New matches, messages, and dates show up here." />
        ) : (
          <>
            {social.alerts.map((alert, index) => (
              <Reveal key={alert.id} index={index}>
                <PressableScale
                  accessibilityRole="button"
                  onPress={() => open(alert.kind, alert.personId)}
                  style={styles.cardWrap}
                >
                  <Glass style={styles.card}>
                    <View style={styles.iconWrap}>
                      <Icon name={icons[alert.kind]} size={20} color={colors.coral} />
                    </View>
                    <View style={styles.copy}>
                      <Text style={[styles.text, !alert.read && styles.unread]}>{alert.text}</Text>
                      <Text style={styles.when}>{formatWhen(alert.at)}</Text>
                    </View>
                    {alert.read ? null : <View style={styles.dot} />}
                  </Glass>
                </PressableScale>
              </Reveal>
            ))}
            <PressableScale accessibilityRole="button" onPress={social.clearAlerts} style={styles.clear}>
              <Text style={styles.clearLabel}>Clear all</Text>
            </PressableScale>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: space.xl,
    paddingBottom: space.xxl,
  },
  note: {
    ...type.caption,
    marginBottom: space.lg,
    color: colors.mist,
  },
  cardWrap: {
    marginBottom: space.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(227,106,79,0.14)',
  },
  copy: {
    flex: 1,
  },
  text: {
    ...type.body,
    color: colors.ink,
  },
  unread: {
    fontWeight: '700',
  },
  when: {
    ...type.caption,
    marginTop: 2,
    color: colors.muted,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.coral,
  },
  clear: {
    alignSelf: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  clearLabel: {
    ...type.label,
    color: colors.mist,
  },
});
