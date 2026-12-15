import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Choice } from '@/components/ui';
import { genders, profiles, type Gender } from '@/data/profiles';
import { useSea, type Sighting } from '@/state/sea';
import { colors } from '@/theme';

export function RealLifeCrushes({ which }: { which: 'saw' | 'sawme' }) {
  const { sightings, addSighting, removeSighting, noticedIds, toggleNoticed, plans, confirmPlan } = useSea();
  const sawMe = profiles.filter((person) => person.noticedYou);
  const [gender, setGender] = useState<Gender | null>(null);
  const [wearing, setWearing] = useState('');
  const [distance, setDistance] = useState('');
  const [direction, setDirection] = useState('');
  const [saving, setSaving] = useState(false);
  const ready =
    gender !== null && wearing.trim().length > 0 && distance.trim().length > 0 && direction.trim().length > 0;

  async function save() {
    if (!ready || saving || !gender) {
      return;
    }
    setSaving(true);
    try {
      await addSighting({ gender, wearing, distance, direction });
      setGender(null);
      setWearing('');
      setDistance('');
      setDirection('');
    } finally {
      setSaving(false);
    }
  }

  if (which === 'sawme') {
    const crushed = sawMe.filter((person) => noticedIds.includes(person.id));
    const open = sawMe.filter((person) => !noticedIds.includes(person.id));
    return (
      <>
        {open.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
        {open.map((person) => {
          const liked = noticedIds.includes(person.id);
          const mutual = liked && person.noticedYou;
          const plan = plans.find((item) => item.reason === 'nearby' && item.person.id === person.id);
          return (
            <View key={person.id} style={styles.card}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push(`/person/${person.id}` as Href)}
                style={({ pressed }) => [styles.personTap, pressed && styles.pressed]}
              >
                <Image source={person.photo} style={styles.photo} />
                <View style={styles.copy}>
                  <Text style={styles.name}>
                    {person.name}, {person.age}
                  </Text>
                  <Text style={styles.meta}>{person.wearing}</Text>
                  {mutual ? <Text style={styles.meta}>Match</Text> : null}
                </View>
              </Pressable>
              <Choice label={liked ? 'Liked' : 'Like'} selected={liked} onPress={() => toggleNoticed(person.id)} />
              {plan?.status === 'suggested' ? (
                <Choice label="Confirm" selected={false} onPress={() => confirmPlan(person.id)} />
              ) : null}
              {plan && plan.status !== 'suggested' ? (
                <Text style={styles.meta}>
                  {plan.status === 'set' ? 'Set' : plan.status === 'waiting' ? 'Waiting' : 'Pick a time on About Me.'}
                </Text>
              ) : null}
            </View>
          );
        })}
        <Text style={styles.crushedTitle}>Crushed</Text>
        {crushed.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
        {crushed.map((person) => (
          <View key={person.id} style={styles.card}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/person/${person.id}` as Href)}
              style={({ pressed }) => [styles.personTap, pressed && styles.pressed]}
            >
              <Image source={person.photo} style={styles.photo} />
              <View style={styles.copy}>
                <Text style={styles.name}>
                  {person.name}, {person.age}
                </Text>
                <Text style={styles.meta}>{person.wearing}</Text>
              </View>
            </Pressable>
            <Choice label="Remove" selected={false} onPress={() => toggleNoticed(person.id)} />
          </View>
        ))}
      </>
    );
  }

  return (
    <>
      <Text style={styles.label}>Gender</Text>
      <View style={styles.genders}>
        {genders.map((item) => (
          <Choice
            key={item}
            label={item}
            tone="sea"
            selected={gender === item}
            onPress={() => setGender(item)}
          />
        ))}
      </View>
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
      <Text style={styles.crushedTitle}>Crushed</Text>
      {sightings.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
      {sightings.map((sighting) => (
        <SightingCard key={sighting.id} sighting={sighting} onRemove={() => removeSighting(sighting.id)} />
      ))}
    </>
  );
}

function SightingCard({ sighting, onRemove }: { sighting: Sighting; onRemove: () => void }) {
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
      <Text style={styles.sightingTitle}>
        {sighting.gender} · {sighting.wearing}
      </Text>
      <Text style={styles.metaLight}>
        {sighting.distance} · {sighting.direction}
      </Text>
      <Text style={styles.metaLight}>{when}</Text>
      {spot ? <Text style={styles.metaLight}>{spot}</Text> : null}
      <Choice label="Remove" selected={false} onPress={onRemove} />
    </View>
  );
}

const styles = StyleSheet.create({
  genders: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  crushedTitle: {
    marginTop: 22,
    fontSize: 20,
    fontWeight: '700',
    color: colors.foam,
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
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 12,
    marginTop: 12,
  },
  personTap: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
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
  meta: {
    marginTop: 2,
    fontSize: 14,
    color: colors.muted,
  },
  pressed: {
    opacity: 0.86,
  },
});
