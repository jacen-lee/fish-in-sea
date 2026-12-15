import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import type { Person } from '@/data/profiles';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function PeopleIKnowScreen() {
  const { people, crushIds, toggleCrush } = useSea();
  const selected = people.filter((person) => crushIds.includes(person.id)).length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Crush</Text>
        <Text style={styles.count}>
          {selected === 0 ? 'None selected' : `${selected} selected`}
        </Text>
        {people.length === 0 ? (
          <Text style={styles.count}>No one yet.</Text>
        ) : null}
        {people.map((person) => (
          <CrushRow
            key={person.id}
            person={person}
            marked={crushIds.includes(person.id)}
            onPress={() => toggleCrush(person.id)}
          />
        ))}
      </ScrollView>
    </Screen>
  );
}

function CrushRow({
  person,
  marked,
  onPress,
}: {
  person: Person;
  marked: boolean;
  onPress: () => void;
}) {
  const mutual = marked && person.crushesYou;
  const status = mutual ? 'Match' : '';

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: marked }}
      onPress={onPress}
      style={({ pressed }) => [styles.card, marked && styles.cardOn, pressed && styles.pressed]}
    >
      <View style={[styles.check, marked && styles.checkOn]}>
        {marked ? <Text style={styles.checkMark}>✓</Text> : null}
      </View>
      <Image source={person.photo} style={styles.avatar} />
      <View style={styles.copy}>
        <Text style={styles.name}>
          {person.name}
          {person.age > 0 ? `, ${person.age}` : ''}
        </Text>
        <Text style={styles.place}>{person.place}</Text>
        {status ? <Text style={styles.status}>{status}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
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
    fontSize: 16,
    lineHeight: 23,
    color: colors.mist,
  },
  count: {
    marginTop: 16,
    marginBottom: 12,
    fontSize: 14,
    fontWeight: '700',
    color: colors.foam,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
  },
  cardOn: {
    backgroundColor: '#F8E7E1',
  },
  pressed: {
    opacity: 0.86,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#C9D5D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  checkMark: {
    color: colors.foam,
    fontSize: 14,
    fontWeight: '700',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  copy: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  place: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 14,
  },
  status: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
});
