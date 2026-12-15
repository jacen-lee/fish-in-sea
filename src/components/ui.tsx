import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';

export function BackHeader({ title }: { title: string }) {
  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.back}>Back</Text>
      </Pressable>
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
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  tone?: 'card' | 'sea';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        tone === 'sea' && styles.choiceSea,
        selected && styles.choiceOn,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.choiceLabel,
          tone === 'sea' && styles.choiceLabelSea,
          selected && styles.choiceLabelOn,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 8,
    paddingBottom: 12,
    gap: 8,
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
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9D5D2',
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignSelf: 'flex-start',
  },
  choiceSea: {
    borderColor: colors.mist,
  },
  choiceOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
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
