import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Glass } from '@/components/Glass';
import { PressableScale, Reveal } from '@/components/Motion';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { BackBar, BackHeader } from '@/components/ui';
import { profiles } from '@/data/profiles';
import { useSea } from '@/state/sea';
import { colors, radius, space, type } from '@/theme';

export default function BlockedScreen() {
  const { social } = useSea();
  const blocked = social.blockedIds.flatMap((id) => profiles.filter((person) => person.id === id));

  return (
    <Screen edges={['top', 'bottom']}>
      <BackBar />
      <ScrollView contentContainerStyle={styles.page} contentInsetAdjustmentBehavior="never">
        <BackHeader title="Blocked people" />
        {blocked.length === 0 ? (
          <EmptyState
            icon="block"
            title="No one is blocked"
            body="People you block disappear from Spark, Crush, Date, and Messages."
          />
        ) : (
          blocked.map((person, index) => (
            <Reveal key={person.id} index={index}>
              <Glass style={styles.card}>
                <Image source={person.photo} style={styles.photo} />
                <View style={styles.copy}>
                  <Text style={styles.name}>{person.name}</Text>
                  <Text style={styles.sub}>{person.age}</Text>
                </View>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={`Unblock ${person.name}`}
                  onPress={() => social.unblockPerson(person.id)}
                  style={styles.unblock}
                >
                  <Text style={styles.unblockLabel}>Unblock</Text>
                </PressableScale>
              </Glass>
            </Reveal>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: space.xl,
    paddingBottom: space.xxl,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.lg,
  },
  photo: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
  },
  copy: {
    flex: 1,
  },
  name: {
    ...type.title,
    fontSize: 18,
    color: colors.ink,
  },
  sub: {
    ...type.caption,
    color: colors.muted,
  },
  unblock: {
    minHeight: 40,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.line,
    justifyContent: 'center',
  },
  unblockLabel: {
    ...type.label,
    color: colors.ink,
  },
});
