import { type ReactNode } from 'react';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Glass } from '@/components/Glass';
import { colors } from '@/theme';

export function BackBar() {
  return (
    <View style={styles.backBar}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={12} style={styles.backHit}>
        <Text style={styles.back}>Back</Text>
      </Pressable>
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

export function Door({
  href,
  kicker,
  title,
  body,
}: {
  href: Href;
  kicker: string;
  title: string;
  body: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(href)}
      style={({ pressed }) => [styles.door, pressed && styles.pressed]}
    >
      <Text style={styles.doorKicker}>{kicker}</Text>
      <Text style={styles.doorTitle}>{title}</Text>
      <Text style={styles.doorBody}>{body}</Text>
    </Pressable>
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
    paddingHorizontal: 20,
    paddingTop: 8,
    backgroundColor: colors.sea,
  },
  backHit: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
  },
  header: {
    paddingBottom: 12,
  },
  back: {
    color: colors.coral,
    fontSize: 16,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  door: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 18,
    marginBottom: 12,
  },
  doorKicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.coral,
  },
  doorTitle: {
    marginTop: 6,
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  doorBody: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  choice: {
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9D5D2',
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
