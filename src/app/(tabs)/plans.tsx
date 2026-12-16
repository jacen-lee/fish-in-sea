import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Glass } from '@/components/Glass';
import { PickMeetTime } from '@/components/PickMeetTime';
import { Screen } from '@/components/Screen';
import { Subtabs } from '@/components/Subtabs';
import type { MeetDay } from '@/logic/meet';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';
import type { Plan } from '@/logic/match';

const statusLabel = {
  'needs-time': 'Pick a time',
  suggested: 'Confirm to set',
  waiting: 'Waiting',
  set: 'Set',
};

export default function PlansScreen() {
  const { plans, heldSlotKeys, confirmPlan, swapPlan, changeSetTime, confirmSetTime, addDateWindow } = useSea();
  const [tab, setTab] = useState<'open' | 'set'>('open');
  const meetups = plans.filter(
    (plan) => plan.reason !== 'alike' && (tab === 'set' ? plan.status === 'set' : plan.status !== 'set'),
  );

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Date</Text>
        <Subtabs
          tabs={[
            { id: 'open', label: 'Open' },
            { id: 'set', label: 'Set' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      <ScrollView style={styles.list} contentContainerStyle={styles.page} contentInsetAdjustmentBehavior="never">
        {meetups.length === 0 ? (
          <Text style={styles.empty}>None yet.</Text>
        ) : (
          meetups.map((plan) => (
            <PlanCard
              key={`${plan.reason}:${plan.person.id}`}
              plan={plan}
              bookedKeys={heldSlotKeys}
              onConfirm={() => confirmPlan(plan.person.id)}
              onSwap={() => swapPlan(plan.person.id)}
              onChangeTime={() => changeSetTime(plan.person.id)}
              onConfirmTime={() => confirmSetTime(plan.person.id)}
              onPickTime={(window) => addDateWindow(window)}
            />
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

function PlanCard({
  plan,
  bookedKeys,
  onConfirm,
  onSwap,
  onChangeTime,
  onConfirmTime,
  onPickTime,
}: {
  plan: Plan;
  bookedKeys: string[];
  onConfirm: () => void;
  onSwap: () => void;
  onChangeTime: () => void;
  onConfirmTime: () => void;
  onPickTime: (window: { day: MeetDay; start: number; end: number }) => void;
}) {
  const status = plan.timePending
    ? 'Confirm the new time.'
    : plan.status === 'needs-time'
      ? 'No matching time. Pick a time you can meet.'
      : statusLabel[plan.status];
  return (
    <Glass style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${plan.person.name}'s profile`}
        onPress={() => router.push(`/person/${plan.person.id}` as Href)}
        style={({ pressed }) => [styles.who, pressed && styles.pressed]}
      >
        <Image source={plan.person.photo} style={styles.photo} />
        <View style={styles.whoCopy}>
          <Text style={styles.reason}>{plan.from}</Text>
          <Text style={styles.name}>
            {plan.person.name}, {plan.person.age}
          </Text>
          <Text style={styles.profileLink}>View profile</Text>
        </View>
      </Pressable>
      <View style={styles.detail}>
        {plan.slot ? (
          <Text style={styles.when}>{plan.slot}</Text>
        ) : (
          <PickMeetTime slots={plan.person.availability} blocked={bookedKeys} onPick={onPickTime} />
        )}
        {plan.place ? <Text style={styles.place}>{plan.place}</Text> : null}
        {plan.status !== 'set' && plan.conflicts?.length
          ? plan.conflicts.map((conflict) => (
              <Text key={conflict.key} style={styles.notice}>
                {conflict.label} is already a date with {conflict.name}.
              </Text>
            ))
          : null}
        <Text style={styles.status}>{status}</Text>
      </View>
      {plan.status === 'suggested' ? (
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={onSwap} style={styles.secondary}>
            <Text style={styles.secondaryLabel}>Swap time</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onConfirm} style={styles.primary}>
            <Text style={styles.primaryLabel}>Confirm</Text>
          </Pressable>
        </View>
      ) : null}
      {plan.status === 'set' ? (
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={onChangeTime} style={styles.secondary}>
            <Text style={styles.secondaryLabel}>Change time</Text>
          </Pressable>
        </View>
      ) : null}
      {plan.status === 'waiting' ? (
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={onChangeTime} style={styles.secondary}>
            <Text style={styles.secondaryLabel}>Change time</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onConfirmTime} style={styles.primary}>
            <Text style={styles.primaryLabel}>Confirm</Text>
          </Pressable>
        </View>
      ) : null}
    </Glass>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    backgroundColor: colors.sea,
  },
  list: {
    flex: 1,
  },
  page: {
    paddingHorizontal: 20,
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
  empty: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.foam,
  },
  card: {
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
  },
  who: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.86,
  },
  photo: {
    width: 84,
    height: 84,
    borderRadius: 18,
  },
  whoCopy: {
    flex: 1,
  },
  profileLink: {
    marginTop: 6,
    color: colors.coral,
    fontSize: 15,
    fontWeight: '700',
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
  detail: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  when: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  place: {
    marginTop: 4,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  notice: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 18,
    color: colors.coral,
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
