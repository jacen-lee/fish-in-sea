import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Screen } from '@/components/Screen';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function HomeScreen() {
  const { people, crushIds, noticedIds, interestScore } = useSea();
  const unmatched = people
    .filter((person) => {
      const mutualCrush = crushIds.includes(person.id) && person.crushesYou;
      const mutualShore = noticedIds.includes(person.id) && person.noticedYou;
      return !mutualCrush && !mutualShore;
    })
    .sort((a, b) => score(b) - score(a));

  function score(person: (typeof people)[number]) {
    const match = interestScore(person);
    return match.interests.length * 2 + match.type.length * 3;
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Open Sea</Text>
        {unmatched.length === 0 ? (
          <Text style={styles.empty}>
            {people.length === 0
              ? 'No one yet.'
              : 'All matched.'}
          </Text>
        ) : null}
        {unmatched.map((person) => {
          const match = interestScore(person);
          const shared = [...match.interests, ...match.type];
          return (
            <Pressable
              key={person.id}
              accessibilityRole="button"
              onPress={() => router.push(`/person/${person.id}` as Href)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <Image source={person.photo} style={styles.photo} />
              <View style={styles.copy}>
                <Text style={styles.name}>
                  {person.name}, {person.age}
                </Text>
                <Text style={styles.place}>{person.place}</Text>
                {shared.length > 0 ? <Text style={styles.line}>{shared.join(', ')}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
  },
  kicker: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  title: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  lead: {
    marginTop: 10,
    marginBottom: 18,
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
    flexDirection: 'row',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 12,
    marginBottom: 12,
  },
  pressed: {
    opacity: 0.86,
  },
  photo: {
    width: 84,
    height: 84,
    borderRadius: 18,
  },
  copy: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  place: {
    marginTop: 2,
    fontSize: 14,
    color: colors.muted,
  },
  line: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
});
