import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { colors } from '@/theme';

export default function WelcomeScreen() {
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.page}>
        <View>
          <View style={styles.mark}>
            <Text style={styles.markLetter}>F</Text>
          </View>
          <Text style={styles.kicker}>18+</Text>
          <Text style={styles.title}>Fish in Sea</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/connect?next=meet' as Href)}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonLabel}>Dive in</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 36,
    paddingBottom: 24,
  },
  mark: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderColor: colors.foam,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markLetter: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  kicker: {
    marginTop: 28,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  title: {
    marginTop: 10,
    fontSize: 52,
    lineHeight: 54,
    fontWeight: '700',
    color: colors.foam,
  },
  lead: {
    marginTop: 16,
    fontSize: 20,
    lineHeight: 28,
    color: colors.foam,
  },
  note: {
    marginTop: 16,
    fontSize: 15,
    lineHeight: 22,
    color: colors.mist,
  },
  button: {
    backgroundColor: colors.coral,
    borderRadius: 28,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  buttonPressed: {
    opacity: 0.86,
  },
  buttonLabel: {
    color: colors.foam,
    fontSize: 17,
    fontWeight: '700',
  },
});
