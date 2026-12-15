import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { Subtabs } from '@/components/Subtabs';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';
import type { Plan } from '@/logic/match';

const reasonLabel = {
  crush: 'Mutual crush',
  nearby: 'You both marked a sighting',
  alike: 'Shared taste',
};

const statusLabel = {
  'needs-time': 'Pick a time',
  suggested: 'Confirm to set',
  waiting: 'Waiting',
  set: 'Set',
};

export default function PlansScreen() {
  const { plans, confirmPlan, swapPlan } = useSea();
  const [tab, setTab] = useState<'open' | 'set'>('open');
  const meetups = plans.filter((plan) => plan.reason !== 'nearby' && (tab === 'set' ? plan.status === 'set' : plan.status !== 'set'));

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Dates</Text>
        <Subtabs
          tabs={[
            { id: 'open', label: 'Open' },
            { id: 'set', label: 'Set' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {meetups.length === 0 ? (
          <Text style={styles.empty}>None yet.</Text>
        ) : (
          meetups.map((plan) => (
            <PlanCard
              key={`${plan.reason}:${plan.person.id}`}
              plan={plan}
              onConfirm={() => confirmPlan(plan.person.id)}
              onSwap={() => swapPlan(plan.person.id)}
            />
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

function PlanCard({
  plan,
  onConfirm,
  onSwap,
}: {
  plan: Plan;
  onConfirm: () => void;
  onSwap: () => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.who}>
        <Image source={plan.person.photo} style={styles.photo} />
        <View style={styles.whoCopy}>
          <Text style={styles.reason}>{reasonLabel[plan.reason]}</Text>
          <Text style={styles.name}>
            {plan.person.name}, {plan.person.age}
          </Text>
        </View>
      </View>
      {plan.slot && plan.place ? (
        <Text style={styles.when}>
          {plan.place}
          {'\n'}
          {plan.slot}
        </Text>
      ) : null}
      <Text style={styles.status}>{statusLabel[plan.status]}</Text>
      {plan.status === 'suggested' ? (
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            disabled={plan.remainingSwaps === 0}
            onPress={onSwap}
            style={[styles.secondary, plan.remainingSwaps === 0 && styles.disabled]}
          >
            <Text style={styles.secondaryLabel}>
              {plan.remainingSwaps > 0 ? 'Swap time' : 'No other time'}
            </Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onConfirm} style={styles.primary}>
            <Text style={styles.primaryLabel}>Confirm</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
  },
  kicker: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  title: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  lead: {
    marginTop: 10,
    marginBottom: 16,
    fontSize: 16,
    lineHeight: 23,
    color: colors.mist,
  },
  empty: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.foam,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
  },
  who: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  photo: {
    width: 64,
    height: 64,
    borderRadius: 16,
  },
  whoCopy: {
    flex: 1,
  },
  reason: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.coral,
  },
  name: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  when: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  status: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  secondary: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  secondaryLabel: {
    color: colors.ink,
    fontWeight: '700',
    fontSize: 15,
  },
  disabled: {
    opacity: 0.45,
  },
  primary: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryLabel: {
    color: colors.foam,
    fontWeight: '700',
    fontSize: 15,
  },
});
