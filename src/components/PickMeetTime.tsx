import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Choice } from '@/components/ui';
import type { TimeSlot } from '@/data/profiles';
import {
  formatClock,
  formatMonthDay,
  meetDays,
  theirOpenings,
  type MeetDay,
} from '@/logic/meet';
import { colors, radius, space } from '@/theme';

export function PickMeetTime({
  slots,
  blocked = [],
  onPick,
}: {
  slots: TimeSlot[];
  blocked?: string[];
  onPick: (window: { day: MeetDay; start: number; end: number }) => void;
}) {
  const openings = theirOpenings(slots);
  const blockedSet = new Set(blocked);
  const days = openings.reduce<{ day: MeetDay; label: string }[]>((list, item) => {
    if (list.some((entry) => entry.day === item.day)) {
      return list;
    }
    const name = meetDays.find((day) => day.id === item.day)?.short ?? item.day;
    list.push({ day: item.day, label: `${name}, ${formatMonthDay(item.date)}` });
    return list;
  }, []);
  const [day, setDay] = useState<MeetDay | null>(days[0]?.day ?? null);
  const [start, setStart] = useState<number | null>(null);
  const activeDay = days.some((item) => item.day === day) ? day : (days[0]?.day ?? null);
  const times = openings.filter((item) => item.day === activeDay);
  const openTimes = times.filter((item) => !blockedSet.has(`${item.day}:${item.start}`));
  const takenTimes = times.filter((item) => blockedSet.has(`${item.day}:${item.start}`));
  const chosen = openTimes.some((item) => item.start === start) ? start : (openTimes[0]?.start ?? null);
  const picked = openTimes.find((item) => item.start === chosen);

  if (!activeDay) {
    return null;
  }

  const when =
    picked && chosen != null
      ? `${meetDays.find((item) => item.id === activeDay)?.label ?? activeDay}, ${formatMonthDay(picked.date)}, ${formatClock(chosen)}`
      : null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Day</Text>
      <View style={styles.pills}>
        {days.map((item) => (
          <Choice key={item.day} label={item.label} selected={activeDay === item.day} onPress={() => setDay(item.day)} />
        ))}
      </View>
      <Text style={styles.label}>Time</Text>
      <View style={styles.pills}>
        {openTimes.map((item) => (
          <Choice
            key={item.start}
            label={formatClock(item.start)}
            selected={item.start === chosen}
            onPress={() => setStart(item.start)}
          />
        ))}
        {takenTimes.map((item) => (
          <View key={`taken-${item.start}`} style={styles.blocked}>
            <Text style={styles.blockedLabel}>{formatClock(item.start)}</Text>
          </View>
        ))}
      </View>
      {when && chosen != null ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Match ${when}`}
          onPress={() => onPick({ day: activeDay, start: chosen, end: chosen + 15 })}
          style={({ pressed }) => [styles.match, pressed && styles.pressed]}
        >
          <Text style={styles.matchLabel}>Match {when}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: space.md,
  },
  label: {
    marginTop: space.sm,
    marginBottom: space.sm,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  blocked: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    opacity: 0.4,
  },
  blockedLabel: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'line-through',
  },
  match: {
    marginTop: space.md,
    minHeight: 48,
    borderRadius: 24,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  matchLabel: {
    color: colors.foam,
    fontWeight: '700',
    fontSize: 15,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.86,
  },
});
