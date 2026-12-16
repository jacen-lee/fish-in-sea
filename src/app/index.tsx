import { useState } from 'react';
import { router, type Href } from 'expo-router';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Glass } from '@/components/Glass';
import { Screen } from '@/components/Screen';
import { useSea, type LoginMethod } from '@/state/sea';
import { colors } from '@/theme';

const providers: { id: Exclude<LoginMethod, 'email'>; label: string }[] = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'apple', label: 'Continue with Apple' },
  { id: 'meta', label: 'Continue with Meta' },
];

export default function WelcomeScreen() {
  const { logIn } = useSea();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const emailReady = /^\S+@\S+\.\S+$/.test(email.trim()) && password.length > 0;

  function enter(method: LoginMethod) {
    logIn(method);
    router.replace('/connect?next=meet' as Href);
  }

  function enterWithEmail() {
    if (!emailReady) {
      setNote('Use an email address and a password.');
      return;
    }
    setNote(null);
    enter('email');
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.page}
          contentInsetAdjustmentBehavior="never"
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.mark}>
            <Text style={styles.markLetter}>F</Text>
          </View>
          <Text style={styles.kicker}>Log in</Text>
          <Text style={styles.title}>Fish in Sea</Text>
          <Text style={styles.lead}>Log in before you enter.</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="you@email.com"
            placeholderTextColor="#8AA0A4"
            textContentType="username"
            style={styles.input}
          />
          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            autoComplete="password"
            secureTextEntry
            placeholder="Password"
            placeholderTextColor="#8AA0A4"
            textContentType="password"
            style={styles.input}
          />
          {note ? <Text style={styles.note}>{note}</Text> : null}
          <Pressable
            accessibilityRole="button"
            onPress={enterWithEmail}
            style={({ pressed }) => [styles.emailButton, pressed && styles.pressed]}
          >
            <Text style={styles.emailLabel}>Log in with email</Text>
          </Pressable>

          <Text style={styles.or}>or</Text>
          {providers.map((provider) => (
            <Pressable
              key={provider.id}
              accessibilityRole="button"
              onPress={() => enter(provider.id)}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Glass style={styles.provider}>
                <Text style={styles.providerLabel}>{provider.label}</Text>
              </Glass>
            </Pressable>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  page: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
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
    marginTop: 8,
    fontSize: 40,
    lineHeight: 44,
    fontWeight: '700',
    color: colors.foam,
  },
  lead: {
    marginTop: 10,
    marginBottom: 8,
    fontSize: 17,
    lineHeight: 24,
    color: colors.mist,
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.foam,
  },
  input: {
    minHeight: 52,
    backgroundColor: colors.card,
    color: colors.ink,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 17,
  },
  note: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 20,
    color: colors.coral,
  },
  emailButton: {
    marginTop: 18,
    backgroundColor: colors.coral,
    borderRadius: 28,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailLabel: {
    color: colors.foam,
    fontSize: 17,
    fontWeight: '700',
  },
  or: {
    marginTop: 22,
    marginBottom: 4,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: colors.mist,
  },
  provider: {
    marginTop: 10,
    borderRadius: 28,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerLabel: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.86,
  },
});
