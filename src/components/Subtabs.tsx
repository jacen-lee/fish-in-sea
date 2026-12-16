import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Glass } from '@/components/Glass';
import { colors, radius, space } from '@/theme';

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
    <View style={styles.row}>
      {tabs.map((tab) => {
        const on = tab.id === value;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(tab.id)}
            style={({ pressed }) => [styles.tabWrap, pressed && styles.pressed]}
          >
            <Glass
              interactive
              scheme={on ? 'light' : 'dark'}
              tint={on ? colors.coral : colors.sea}
              style={[styles.tab, on && styles.tabOn]}
            >
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.label, on && styles.labelOn]}>
                {tab.label}
              </Text>
            </Glass>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space.sm,
    paddingVertical: space.md,
  },
  tabWrap: {
    flex: 1,
  },
  tab: {
    minHeight: 44,
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  label: {
    width: '100%',
    color: colors.foam,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  labelOn: {
    color: colors.card,
  },
  pressed: {
    opacity: 0.86,
  },
});
