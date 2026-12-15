import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { BackHeader } from '@/components/ui';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

const steps = ['Look straight ahead.', 'Turn each way.', 'Done.'];

export default function CheckScreen() {
  const { me, updateMe } = useSea();
  const [step, setStep] = useState(me.faceChecked ? steps.length - 1 : 0);
  const last = step >= steps.length - 1;

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.page}>
        <BackHeader title="Face check" />
        <Text style={styles.step}>
          {step + 1} of {steps.length}
        </Text>
        <Text style={styles.body}>{steps[step]}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (!last) {
              setStep((current) => current + 1);
              return;
            }
            updateMe({ faceChecked: true });
            router.back();
          }}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>{last ? 'Done' : 'Next'}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  step: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.coral,
  },
  body: {
    marginTop: 12,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: colors.foam,
  },
  note: {
    marginTop: 16,
    fontSize: 15,
    lineHeight: 22,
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
  buttonLabel: {
    color: colors.foam,
    fontSize: 17,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.86,
  },
});
