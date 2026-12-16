import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { AlertsBell } from '@/components/AlertsBell';
import { Glass } from '@/components/Glass';
import { PressableScale, Reveal } from '@/components/Motion';
import { EmptyState } from '@/components/States';
import { formatWhen } from '@/logic/time';
import { PickMeetTime } from '@/components/PickMeetTime';
import { Screen } from '@/components/Screen';
import { Subtabs } from '@/components/Subtabs';
import type { MeetDay } from '@/logic/meet';
import { useSea } from '@/state/sea';
import { colors, radius, space, type } from '@/theme';
import type { Plan } from '@/logic/match';

const statusLabel = {
  'needs-time': 'Pick a time',
  suggested: 'Confirm to set',
  waiting: 'Waiting',
  set: 'Set',
};

export default function PlansScreen() {
  const { plans, heldSlotKeys, confirmPlan, swapPlan, changeSetTime, confirmSetTime, addDateWindow } = useSea();
  const { social } = useSea();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'open' | 'set' | 'messages'>(
    params.tab === 'set' || params.tab === 'messages' ? params.tab : 'open',
  );
  const matches = plans.filter((plan) => plan.reason !== 'alike');
  const meetups = matches.filter((plan) => (tab === 'set' ? plan.status === 'set' : plan.status !== 'set'));
  const unread = social.unreadMessages;

  return (
    <Screen corner={<AlertsBell />}>
      <View style={styles.header}>
        <Text style={styles.title}>Date</Text>
        <Subtabs
          tabs={[
            { id: 'open', label: 'Open' },
            { id: 'set', label: 'Set' },
            { id: 'messages', label: unread > 0 ? `Messages ${unread}` : 'Messages' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      <ScrollView style={styles.list} contentContainerStyle={styles.page} contentInsetAdjustmentBehavior="never">
        {tab === 'messages' ? (
          matches.length === 0 ? (
            <EmptyState
              icon="chat"
              title="No messages yet"
              body="When you match with someone, you can write to them here."
            />
          ) : (
            matches.map((plan, index) => {
              const thread = social.threads[plan.person.id] ?? [];
              const last = thread[thread.length - 1];
              const count = social.unread[plan.person.id] ?? 0;
              return (
                <Reveal key={plan.person.id} index={index}>
                  <PressableScale
                    accessibilityRole="button"
                    scaleTo={0.98}
                    onPress={() => router.push(`/chat/${plan.person.id}` as Href)}
                    style={styles.threadWrap}
                  >
                    <Glass style={styles.thread}>
                      <Image source={plan.person.photo} style={styles.threadPhoto} />
                      <View style={styles.whoCopy}>
                        <Text style={styles.name}>{plan.person.name}</Text>
                        <Text style={[styles.preview, count > 0 && styles.previewNew]} numberOfLines={1}>
                          {last ? last.text : 'Say hello'}
                        </Text>
                        {last ? <Text style={styles.threadWhen}>{formatWhen(last.at)}</Text> : null}
                      </View>
                      {count > 0 ? <View style={styles.unreadDot} /> : null}
                    </Glass>
                  </PressableScale>
                </Reveal>
              );
            })
          )
        ) : meetups.length === 0 ? (
          <EmptyState
            icon="calendar"
            title={tab === 'set' ? 'No dates set' : 'Nothing to plan yet'}
            body={
              tab === 'set'
                ? 'Confirm a time in Open and it moves here.'
                : 'Matches from Spark, Crush, and Street Crush show up here.'
            }
          />
        ) : (
          meetups.map((plan, index) => (
            <Reveal key={`${plan.reason}:${plan.person.id}`} index={index}>
            <PlanCard
              plan={plan}
              bookedKeys={heldSlotKeys}
              onConfirm={() => confirmPlan(plan.person.id)}
              onSwap={() => swapPlan(plan.person.id)}
              onChangeTime={() => changeSetTime(plan.person.id)}
              onConfirmTime={() => confirmSetTime(plan.person.id)}
              onPickTime={(window) => addDateWindow(window)}
            />
            </Reveal>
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
      <PressableScale
        accessibilityRole="button"
        onPress={() => router.push(`/chat/${plan.person.id}` as Href)}
        style={styles.messageButton}
      >
        <Text style={styles.secondaryLabel}>Message {plan.person.name.split(' ')[0]}</Text>
      </PressableScale>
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
    paddingHorizontal: space.xl,
    paddingTop: space.sm,
    backgroundColor: colors.sea,
  },
  list: {
    flex: 1,
  },
  page: {
    paddingHorizontal: space.xl,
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
    marginTop: space.xs,
    ...type.display,
    color: colors.foam,
  },
  card: {
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.md,
  },
  who: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.86,
  },
  photo: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
  },
  whoCopy: {
    flex: 1,
  },
  profileLink: {
    marginTop: 6,
    color: colors.coral,
    ...type.label,
  },
  reason: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.coral,
  },
  name: {
    marginTop: space.xs,
    ...type.title,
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
    marginTop: space.xs,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  notice: {
    marginTop: space.sm,
    fontSize: 13,
    lineHeight: 18,
    color: colors.coral,
  },
  status: {
    marginTop: space.sm,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  messageButton: {
    minHeight: 44,
    marginTop: 14,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadWrap: {
    marginBottom: space.md,
  },
  thread: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
  },
  threadPhoto: {
    width: 64,
    height: 64,
    borderRadius: 16,
  },
  preview: {
    marginTop: 2,
    fontSize: 15,
    color: colors.muted,
  },
  previewNew: {
    color: colors.ink,
    fontWeight: '700',
  },
  threadWhen: {
    marginTop: 2,
    fontSize: 12,
    color: colors.muted,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.coral,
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
