import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { BackHeader, Choice } from '@/components/ui';
import { profiles, selfieAt } from '@/data/profiles';
import { formatWhen } from '@/logic/time';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function PersonScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { askToMeet, askedIds } = useSea();
  const person = profiles.find((item) => item.id === id);

  if (!person) {
    return (
      <Screen>
        <View style={styles.page}>
          <BackHeader title="Open Sea" />
          <Text style={styles.empty}>No one yet.</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page}>
        <BackHeader title={person.name} />
        <Image source={person.photo} style={styles.photo} />
        {selfieAt[person.id] ? <Text style={styles.when}>{formatWhen(selfieAt[person.id])}</Text> : null}
        <Text style={styles.age}>
          {person.age} · {person.gender}
        </Text>
        {person.noticedYou ? <Fact label="Saw you" value={person.wearing} /> : null}
        <Shared person={person} />
        <View style={styles.action}>
          <Choice
            label={askedIds.includes(person.id) ? 'Meetup suggested' : 'Suggest a meetup'}
            selected={askedIds.includes(person.id)}
            tone="sea"
            onPress={() => askToMeet(person.id)}
          />
        </View>
        <Fact label="Place" value={person.place} />
        <Fact label="Likes" value={person.interests.join(', ')} />
        <Fact label="Type" value={person.type.join(', ')} />
        <Fact label="Good at" value={person.goodAt} />
        <Fact label="Taste" value={person.taste} />
        <Fact label="Character" value={person.character} />
        <Fact label="Free" value={person.availability.join(', ')} />
      </ScrollView>
    </Screen>
  );
}

function Shared({ person }: { person: NonNullable<ReturnType<typeof profiles.find>> }) {
  const { crushMatch } = useSea();
  const shared = crushMatch(person);
  if (shared.length === 0) {
    return null;
  }
  return <Text style={styles.shared}>Looks like {shared.join(', ')}</Text>;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
  },
  photo: {
    width: '100%',
    height: 420,
    borderRadius: 28,
  },
  when: {
    marginTop: 10,
    marginBottom: 8,
    fontSize: 15,
    color: colors.mist,
  },
  age: {
    fontSize: 16,
    color: colors.mist,
    marginBottom: 8,
  },
  shared: {
    fontSize: 16,
    lineHeight: 22,
    color: colors.foam,
    marginBottom: 12,
  },
  action: {
    marginBottom: 8,
  },
  fact: {
    marginTop: 10,
    backgroundColor: colors.card,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  value: {
    marginTop: 4,
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  empty: {
    marginTop: 12,
    fontSize: 16,
    color: colors.foam,
  },
});
