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
import { BrandMark } from '@/components/BrandMark';
import { Glass } from '@/components/Glass';
import { Screen } from '@/components/Screen';
import { authenticate } from '@/logic/providerAuth';
import { useSea, type LoginMethod } from '@/state/sea';
import { colors } from '@/theme';

const providers: { id: Exclude<LoginMethod, 'email'>; label: string }[] = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'apple', label: 'Continue with Apple' },
  { id: 'meta', label: 'Continue with Meta' },
  { id: 'x', label: 'Continue with X' },
];

export default function WelcomeScreen() {
  const { logIn, updateAccount, account, me, updateMe } = useSea();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'login' | 'create'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const [findEmail, setFindEmail] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const emailReady = /^\S+@\S+\.\S+$/.test(email.trim()) && password.length > 0;

  function saveFound() {
    const target = findEmail.trim();
    if (!/^\S+@\S+\.\S+$/.test(target) || nextPassword.length === 0) {
      setNote('Use an email address and a new password.');
      return;
    }
    updateAccount({ email: target, password: nextPassword });
    setEmail(target);
    setPassword(nextPassword);
    setForgot(false);
    setNote('New password saved. Log in with it.');
  }

  function enter(method: LoginMethod, identity?: { email?: string; password?: string }, practice?: string) {
    logIn(method, identity);
    const note = practice ? `&note=${encodeURIComponent(practice)}` : '';
    router.replace(`/connect?next=meet${note}` as Href);
  }

  async function enterWithProvider(provider: Exclude<LoginMethod, 'email'>) {
    if (busy) {
      return;
    }
    setBusy(true);
    setNote(null);
    const result = await authenticate(provider);
    setBusy(false);
    if (result.status === 'cancelled') {
      return;
    }
    if (result.status === 'error') {
      setNote(result.message);
      return;
    }
    if (result.status === 'ok') {
      if (result.name && !(me.name ?? '').trim()) {
        updateMe({ name: result.name });
      }
      enter(provider, result.email ? { email: result.email } : undefined);
      return;
    }
    enter(provider, undefined, result.note);
  }

  function enterWithEmail() {
    if (!emailReady) {
      setNote('Use an email address and a password.');
      return;
    }
    const sameEmail = account.email.trim().toLowerCase() === email.trim().toLowerCase();
    if (account.password.length > 0 && sameEmail && account.password !== password) {
      setNote('That password does not match this account.');
      return;
    }
    setNote(null);
    enter('email', { email: email.trim(), password });
  }

  function createAccount() {
    if (!emailReady) {
      setNote('Use an email address and a password.');
      return;
    }
    if (password !== confirm) {
      setNote('Those passwords do not match.');
      return;
    }
    setNote(null);
    enter('email', { email: email.trim(), password });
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
          <Text style={styles.kicker}>{mode === 'create' ? 'Create an account' : 'Log in'}</Text>
          <Text style={styles.title}>Fish in Sea</Text>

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
          {mode === 'create' ? (
            <>
              <Text style={styles.label}>Confirm password</Text>
              <TextInput
                value={confirm}
                onChangeText={setConfirm}
                autoCapitalize="none"
                secureTextEntry
                placeholder="Confirm password"
                placeholderTextColor="#8AA0A4"
                textContentType="newPassword"
                style={styles.input}
              />
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setForgot((open) => !open);
                setFindEmail(email);
                setNote(null);
              }}
              style={({ pressed }) => [styles.find, pressed && styles.pressed]}
            >
              <Text style={styles.findLabel}>Forgot my password</Text>
            </Pressable>
          )}
          {forgot ? (
            <View>
              <Text style={styles.label}>Email on the account</Text>
              <TextInput
                value={findEmail}
                onChangeText={setFindEmail}
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="you@email.com"
                placeholderTextColor="#8AA0A4"
                style={styles.input}
              />
              <Text style={styles.label}>New password</Text>
              <TextInput
                value={nextPassword}
                onChangeText={setNextPassword}
                autoCapitalize="none"
                secureTextEntry
                placeholder="New password"
                placeholderTextColor="#8AA0A4"
                style={styles.input}
              />
              <Pressable
                accessibilityRole="button"
                onPress={saveFound}
                style={({ pressed }) => [styles.savePassword, pressed && styles.pressed]}
              >
                <Text style={styles.savePasswordLabel}>Save password</Text>
              </Pressable>
            </View>
          ) : null}
          {note ? <Text style={styles.note}>{note}</Text> : null}
          <Pressable
            accessibilityRole="button"
            onPress={mode === 'create' ? createAccount : enterWithEmail}
            style={({ pressed }) => [styles.emailButton, pressed && styles.pressed]}
          >
            <Text style={styles.emailLabel}>{mode === 'create' ? 'Create account' : 'Log in with email'}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode((current) => (current === 'login' ? 'create' : 'login'));
              setForgot(false);
              setNote(null);
            }}
            style={({ pressed }) => [styles.find, pressed && styles.pressed]}
          >
            <Text style={styles.findLabel}>
              {mode === 'create' ? 'Log in' : 'Create an account'}
            </Text>
          </Pressable>

          <Text style={styles.or}>or</Text>
          {providers.map((provider) => (
            <Pressable
              key={provider.id}
              accessibilityRole="button"
              onPress={() => void enterWithProvider(provider.id)}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Glass style={styles.provider}>
                <View style={styles.providerRow}>
                  <BrandMark name={provider.id} size={22} />
                  <Text style={styles.providerLabel}>{provider.label}</Text>
                </View>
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
    marginBottom: 8,
    fontSize: 40,
    lineHeight: 44,
    fontWeight: '700',
    color: colors.foam,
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
  find: {
    alignSelf: 'flex-start',
    marginTop: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  findLabel: {
    color: colors.coral,
    fontSize: 16,
    fontWeight: '700',
  },
  savePassword: {
    marginTop: 14,
    minHeight: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savePasswordLabel: {
    color: colors.foam,
    fontSize: 16,
    fontWeight: '700',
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
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
