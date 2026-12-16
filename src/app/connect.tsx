import { useState } from 'react';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Glass } from '@/components/Glass';
import { Screen } from '@/components/Screen';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function ConnectScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { contactsOn, contactsNote, facebook, instagram, connectContacts, toggleFacebook, toggleInstagram } =
    useSea();
  const [showPasswordNote, setShowPasswordNote] = useState(true);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>People you know</Text>
        <LinkRow label="Contacts" on={contactsOn} onPress={() => void connectContacts()} />
        {contactsNote ? <Text style={styles.note}>{contactsNote}</Text> : null}
        <LinkRow label="Facebook" on={facebook} onPress={toggleFacebook} />
        <LinkRow label="Instagram" on={instagram} onPress={toggleInstagram} />
        {showPasswordNote ? (
          <View style={styles.noteRow}>
            <Text style={styles.noteFlex}>Facebook and Instagram do not ask for a password.</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss"
              hitSlop={8}
              onPress={() => setShowPasswordNote(false)}
              style={({ pressed }) => [styles.dismiss, pressed && styles.pressed]}
            >
              <Text style={styles.dismissLabel}>×</Text>
            </Pressable>
          </View>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (next === 'meet') {
              router.push('/meet' as Href);
              return;
            }
            router.back();
          }}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>Continue</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

function LinkRow({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Glass style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.link, on && styles.linkOn, pressed && styles.pressed]}
      >
        <Text style={[styles.linkLabel, on && styles.linkLabelOn]}>{on ? 'Connected' : 'Connect'}</Text>
      </Pressable>
    </Glass>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    color: colors.foam,
    marginBottom: 8,
  },
  row: {
    marginTop: 16,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  link: {
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9D5D2',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  linkLabel: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  linkLabelOn: {
    color: colors.foam,
  },
  note: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mist,
  },
  noteRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noteFlex: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mist,
  },
  dismiss: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissLabel: {
    color: colors.mist,
    fontSize: 28,
    lineHeight: 28,
    fontWeight: '400',
  },
  button: {
    marginTop: 28,
    backgroundColor: colors.coral,
    borderRadius: 28,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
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
