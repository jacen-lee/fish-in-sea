import { ScrollView, StyleSheet, Text } from 'react-native';
import { Glass } from '@/components/Glass';
import { Screen } from '@/components/Screen';
import { BackBar, BackHeader, Choice } from '@/components/ui';
import type { Person } from '@/data/profiles';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function AlikeScreen() {
  const { people, interestScore, askToMeet, plans } = useSea();
  const ranked = people.filter((person) => !person.noticedYou).sort((a, b) => score(b) - score(a));

  function score(person: Person) {
    const match = interestScore(person);
    return match.interests.length * 2 + match.type.length * 3;
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <BackBar />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.page} contentInsetAdjustmentBehavior="never">
        <BackHeader title="Alike" />
        <Text style={styles.lead}>People who share your taste.</Text>
        {ranked.length === 0 ? <Text style={styles.empty}>No one yet.</Text> : null}
        {ranked.map((person) => {
          const match = interestScore(person);
          const asked = plans.some((plan) => plan.person.id === person.id && plan.reason === 'alike');
          return (
            <Glass key={person.id} style={styles.card}>
              <Text style={styles.name}>
                {person.name}, {person.age}
              </Text>
              {match.interests.length > 0 ? (
                <Text style={styles.hit}>{match.interests.join(', ')}</Text>
              ) : null}
              {match.type.length > 0 ? (
                <Text style={styles.hit}>{match.type.join(', ')}</Text>
              ) : null}
              <Choice
                label={asked ? 'Meetup suggested' : 'Suggest a meetup'}
                selected={asked}
                onPress={() => askToMeet(person.id)}
              />
            </Glass>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  page: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  lead: {
    marginBottom: 16,
    fontSize: 16,
    lineHeight: 23,
    color: colors.mist,
  },
  empty: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.foam,
  },
  card: {
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    gap: 6,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  line: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  meta: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  hit: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: colors.coral,
  },
});
