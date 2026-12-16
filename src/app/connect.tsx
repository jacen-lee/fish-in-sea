import { useState } from 'react';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BrandMark, type BrandName } from '@/components/BrandMark';
import { Glass } from '@/components/Glass';
import { Screen } from '@/components/Screen';
import { useNetworks } from '@/logic/useNetworks';
import { useSea } from '@/state/sea';
import { colors, radius, space, type } from '@/theme';

export default function ConnectScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { contactsOn, contactsNote, meta, x, signInNote } = useSea();
  const networks = useNetworks();
  const [showPasswordNote, setShowPasswordNote] = useState(true);
  const notice = networks.note ?? signInNote ?? null;

  return (
    <Screen edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>People you know</Text>
        <LinkRow mark="contacts" label="Contacts" on={contactsOn} onPress={() => void networks.pressContacts()} />
        {contactsNote ? <Text style={styles.note}>{contactsNote}</Text> : null}
        {networks.contactsDenied ? (
          <Pressable accessibilityRole="button" onPress={networks.openSettings}>
            <Text style={styles.settingsLink}>Open Settings</Text>
          </Pressable>
        ) : null}
        <LinkRow mark="meta" label="Meta" on={meta} onPress={() => void networks.press('meta')} />
        <LinkRow mark="x" label="X" on={x} onPress={() => void networks.press('x')} />
        {notice ? <Text style={styles.note}>{notice}</Text> : null}
        {showPasswordNote ? (
          <View style={styles.noteRow}>
            <Text style={styles.noteFlex}>Meta and X do not ask for a password.</Text>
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

function LinkRow({
  mark,
  label,
  on,
  onPress,
}: {
  mark: BrandName;
  label: string;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Glass style={styles.row}>
      <View style={styles.identity}>
        <BrandMark name={mark} />
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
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
    marginBottom: space.sm,
  },
  row: {
    marginTop: space.lg,
    borderRadius: radius.md,
    padding: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    flex: 1,
  },
  rowLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  link: {
    minHeight: 44,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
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
    marginTop: space.md,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mist,
  },
  settingsLink: {
    marginTop: space.sm,
    minHeight: 44,
    ...type.label,
    color: colors.coral,
  },
  noteRow: {
    marginTop: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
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
    marginTop: space.xxl,
    backgroundColor: colors.coral,
    borderRadius: radius.xl,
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
