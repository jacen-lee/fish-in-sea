import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Screen } from '@/components/Screen';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function HomeScreen() {
  const { people, crushIds, noticedIds, crushMatch } = useSea();
  const shown = people
    .filter((person) => {
      const mutualCrush = crushIds.includes(person.id) && person.crushesYou;
      const mutualShore = noticedIds.includes(person.id) && person.noticedYou;
      return !mutualCrush && !mutualShore && !crushIds.includes(person.id);
    })
    .filter((person) => crushMatch(person).length > 0)
    .sort((a, b) => crushMatch(b).length - crushMatch(a).length);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Open Sea</Text>
        <Text style={styles.lead}>People who look like your crushes</Text>
        {shown.length === 0 ? <Text style={styles.empty}>No one yet.</Text> : null}
        {shown.map((person) => {
          const shared = crushMatch(person);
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
                {shared.length > 0 ? <Text style={styles.line}>Looks like {shared.join(', ')}</Text> : null}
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
  title: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  lead: {
    marginTop: 6,
    marginBottom: 16,
    fontSize: 16,
    lineHeight: 22,
    color: colors.mist,
  },
  empty: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.foam,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    marginBottom: 16,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.92,
  },
  photo: {
    width: '100%',
    height: 320,
  },
  copy: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  place: {
    marginTop: 4,
    fontSize: 15,
    color: colors.muted,
  },
  line: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
});
