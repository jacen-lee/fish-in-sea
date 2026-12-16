import { type ReactNode } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/Motion';
import { colors, radius, space, type } from '@/theme';

export function BackBar({ right }: { right?: ReactNode }) {
  return (
    <View style={styles.backBar}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => router.back()}
        hitSlop={8}
        scaleTo={0.94}
        style={styles.backHit}
      >
        <Glass tint={colors.sea} scheme="dark" clear style={styles.backPill}>
          <View style={styles.backFlip}>
            <Icon name="chevron" size={18} color={colors.coral} />
          </View>
          <Text style={styles.back}>Back</Text>
        </Glass>
      </PressableScale>
      {right}
    </View>
  );
}

export function BackHeader({ title }: { title: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );
}

export function Choice({
  label,
  selected,
  onPress,
  tone = 'card',
  fill = false,
  mark,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  tone?: 'card' | 'sea';
  fill?: boolean;
  mark?: ReactNode;
}) {
  const onSea = tone === 'sea' && !selected;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [fill && styles.choiceFill, pressed && styles.pressed]}
    >
      <Glass
        interactive
        scheme={onSea ? 'dark' : 'light'}
        tint={selected ? colors.coral : onSea ? colors.sea : colors.card}
        style={[
          styles.choice,
          tone === 'sea' && !selected && styles.choiceSea,
          selected && styles.choiceOn,
          fill && styles.choiceFill,
        ]}
      >
        <View style={styles.choiceRow}>
          {mark}
          <Text
            style={[
              styles.choiceLabel,
              tone === 'sea' && styles.choiceLabelSea,
              selected && styles.choiceLabelOn,
            ]}
          >
            {label}
          </Text>
        </View>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.md,
    backgroundColor: colors.sea,
  },
  backHit: {
    alignSelf: 'flex-start',
  },
  backPill: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingLeft: space.sm,
    paddingRight: space.lg,
    borderRadius: radius.pill,
  },
  backFlip: {
    transform: [{ rotate: '180deg' }],
  },
  header: {
    paddingBottom: space.md,
  },
  back: {
    ...type.label,
    color: colors.coral,
  },
  headerTitle: {
    ...type.display,
    color: colors.foam,
  },
  choice: {
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  choiceFill: {
    alignSelf: 'stretch',
  },
  choiceSea: {
    borderColor: colors.mist,
  },
  choiceOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  choiceLabel: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  choiceLabelSea: {
    color: colors.foam,
  },
  choiceLabelOn: {
    color: colors.foam,
  },
  pressed: {
    opacity: 0.86,
  },
});
