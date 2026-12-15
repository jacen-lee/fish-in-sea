import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { BackHeader } from '@/components/ui';
import { profiles } from '@/data/profiles';
import { colors } from '@/theme';

export default function PersonScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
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
        <Text style={styles.age}>
          {person.age} · {person.gender}
        </Text>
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
    height: 320,
    borderRadius: 24,
    marginBottom: 14,
  },
  age: {
    fontSize: 16,
    color: colors.mist,
    marginBottom: 8,
  },
  fact: {
    marginTop: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  value: {
    marginTop: 4,
    fontSize: 17,
    lineHeight: 23,
    color: colors.foam,
  },
  empty: {
    marginTop: 12,
    fontSize: 16,
    color: colors.foam,
  },
});
