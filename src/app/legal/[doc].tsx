import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Glass } from '@/components/Glass';
import { PressableScale, Reveal } from '@/components/Motion';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { BackBar, BackHeader } from '@/components/ui';
import { docs, supportEmail, type DocId } from '@/data/legal';
import { colors, radius, space, type } from '@/theme';

export default function DocScreen() {
  const params = useLocalSearchParams<{ doc: string }>();
  const key = (Array.isArray(params.doc) ? params.doc[0] : params.doc) as DocId;
  const doc = docs[key];

  if (!doc) {
    return (
      <Screen edges={['top', 'bottom']}>
        <BackBar />
        <EmptyState icon="doc" title="Not found" body="This page does not exist." />
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <BackBar />
      <ScrollView contentContainerStyle={styles.page} contentInsetAdjustmentBehavior="never">
        <BackHeader title={doc.title} />
        {doc.draft ? (
          <Text style={styles.draft}>Draft text for the prototype. A lawyer must review it before launch.</Text>
        ) : null}
        {doc.sections.map((section, index) => (
          <Reveal key={section.heading} index={index}>
            <Glass style={styles.card}>
              <Text style={styles.heading}>{section.heading}</Text>
              <Text style={styles.body}>{section.body}</Text>
            </Glass>
          </Reveal>
        ))}
        {key === 'help' ? (
          <View style={styles.support}>
            <PressableScale
              accessibilityRole="button"
              onPress={() => void Linking.openURL(`mailto:${supportEmail}`)}
              style={styles.supportButton}
            >
              <Text style={styles.supportLabel}>Email support</Text>
            </PressableScale>
            <Text style={styles.draft}>{supportEmail} is a placeholder until a real inbox is set in .env.</Text>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: space.xl,
    paddingBottom: space.xxl,
  },
  draft: {
    ...type.caption,
    marginBottom: space.lg,
    color: colors.mist,
  },
  card: {
    padding: space.lg,
    marginBottom: space.md,
    borderRadius: radius.lg,
  },
  heading: {
    ...type.kicker,
    color: colors.muted,
  },
  body: {
    ...type.body,
    marginTop: space.sm,
    color: colors.ink,
  },
  support: {
    marginTop: space.sm,
  },
  supportButton: {
    minHeight: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coral,
  },
  supportLabel: {
    ...type.heading,
    fontSize: 17,
    color: colors.foam,
  },
});
