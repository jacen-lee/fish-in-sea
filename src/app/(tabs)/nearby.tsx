import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Choice } from '@/components/ui';
import { useSea, type Sighting } from '@/state/sea';
import { colors } from '@/theme';

export default function NearbyScreen() {
  const { people, sightings, addSighting } = useSea();
  const sawMe = people.filter((person) => person.noticedYou);
  const [wearing, setWearing] = useState('');
  const [distance, setDistance] = useState('');
  const [direction, setDirection] = useState('');
  const [saving, setSaving] = useState(false);
  const ready = wearing.trim().length > 0 && distance.trim().length > 0 && direction.trim().length > 0;

  async function save() {
    if (!ready || saving) {
      return;
    }
    setSaving(true);
    try {
      await addSighting({ wearing, distance, direction });
      setWearing('');
      setDistance('');
      setDirection('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>People nearby</Text>

        <Text style={styles.section}>I saw and like</Text>
        <Text style={styles.label}>Wearing</Text>
        <TextInput
          value={wearing}
          onChangeText={setWearing}
          placeholder="Blue jacket"
          placeholderTextColor="#8AA0A4"
          style={styles.input}
        />
        <Text style={styles.label}>How far</Text>
        <TextInput
          value={distance}
          onChangeText={setDistance}
          placeholder="Across the street"
          placeholderTextColor="#8AA0A4"
          style={styles.input}
        />
        <Text style={styles.label}>Direction</Text>
        <TextInput
          value={direction}
          onChangeText={setDirection}
          placeholder="North"
          placeholderTextColor="#8AA0A4"
          style={styles.input}
        />
        <View style={styles.add}>
          <Choice label={saving ? 'Adding' : 'Add'} selected={ready && !saving} tone="sea" onPress={save} />
        </View>
        {sightings.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
        {sightings.map((sighting) => (
          <SightingCard key={sighting.id} sighting={sighting} />
        ))}

        <Text style={styles.section}>Saw me</Text>
        {sawMe.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
        {sawMe.map((person) => (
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
              <Text style={styles.meta}>{person.place}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}

function SightingCard({ sighting }: { sighting: Sighting }) {
  const when = new Date(sighting.at).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const spot =
    sighting.latitude == null || sighting.longitude == null
      ? null
      : `${sighting.latitude.toFixed(4)}, ${sighting.longitude.toFixed(4)}`;

  return (
    <View style={styles.sighting}>
      <Text style={styles.sightingTitle}>{sighting.wearing}</Text>
      <Text style={styles.metaLight}>
        {sighting.distance} · {sighting.direction}
      </Text>
      <Text style={styles.metaLight}>{when}</Text>
      {spot ? <Text style={styles.metaLight}>{spot}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
  },
  title: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  section: {
    marginTop: 22,
    fontSize: 20,
    fontWeight: '700',
    color: colors.foam,
  },
  label: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.foam,
  },
  input: {
    backgroundColor: colors.card,
    color: colors.ink,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  add: {
    marginTop: 14,
  },
  empty: {
    marginTop: 12,
    fontSize: 16,
    color: colors.mist,
  },
  sighting: {
    marginTop: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.mist,
    padding: 16,
    gap: 4,
  },
  sightingTitle: {
    color: colors.foam,
    fontSize: 17,
    fontWeight: '700',
  },
  metaLight: {
    color: colors.mist,
    fontSize: 15,
  },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 12,
    marginTop: 12,
  },
  photo: {
    width: 72,
    height: 72,
    borderRadius: 16,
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
  meta: {
    marginTop: 2,
    fontSize: 14,
    color: colors.muted,
  },
  pressed: {
    opacity: 0.86,
  },
});
