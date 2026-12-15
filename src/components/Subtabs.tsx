import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '@/theme';

export function Subtabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {tabs.map((tab) => {
        const on = tab.id === value;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(tab.id)}
            style={({ pressed }) => [styles.tab, on && styles.tabOn, pressed && styles.pressed]}
          >
            <Text style={[styles.label, on && styles.labelOn]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingVertical: 12,
  },
  tab: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.mist,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tabOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  label: {
    color: colors.foam,
    fontSize: 13,
    fontWeight: '700',
  },
  labelOn: {
    color: colors.card,
  },
  pressed: {
    opacity: 0.86,
  },
});
