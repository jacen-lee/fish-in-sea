import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { GenderPicker } from '@/components/GenderPicker';
import { Screen } from '@/components/Screen';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function MeetScreen() {
  const { me } = useSea();
  const ready = me.showMe.length > 0;

  return (
    <Screen edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Who do you want to meet?</Text>
        <GenderPicker />
        <Pressable
          accessibilityRole="button"
          disabled={!ready}
          onPress={() => router.replace('/(tabs)')}
          style={({ pressed }) => [
            styles.button,
            !ready && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.buttonLabel}>{ready ? 'Continue' : 'Pick at least one'}</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  kicker: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  title: {
    marginTop: 6,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    color: colors.foam,
  },
  lead: {
    marginTop: 12,
    marginBottom: 28,
    fontSize: 16,
    lineHeight: 23,
    color: colors.mist,
  },
  button: {
    marginTop: 'auto',
    backgroundColor: colors.coral,
    borderRadius: 28,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.86,
  },
  buttonLabel: {
    color: colors.foam,
    fontSize: 17,
    fontWeight: '700',
  },
});
