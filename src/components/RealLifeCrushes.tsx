import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Glass } from '@/components/Glass';
import { router, type Href } from 'expo-router';
import { PinMap, type Pin } from '@/components/PinMap';
import { SwipeToRemove } from '@/components/SwipeToRemove';
import { Choice } from '@/components/ui';
import { genders, profiles, type Gender, type Person } from '@/data/profiles';
import { peopleAtSighting } from '@/logic/sighting';
import { heightChoices, useSea, type Height, type Sighting } from '@/state/sea';
import { colors, radius, space, type } from '@/theme';

const backlogDays = [0, 1, 2, 3, 4, 5, 6];

export function RealLifeCrushes({ which }: { which: 'saw' | 'sawme' }) {
  const { sightings, addSighting, removeSighting, noticedIds } = useSea();
  const sawMe = profiles.filter((person) => person.noticedYou);
  const [gender, setGender] = useState<Gender | null>(null);
  const [height, setHeight] = useState<Height | null>(null);
  const [when, setWhen] = useState<'now' | 'earlier'>('now');
  const [dayOffset, setDayOffset] = useState(0);
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('');
  const [period, setPeriod] = useState<'AM' | 'PM'>('PM');
  const [pin, setPin] = useState<Pin | null>(null);
  const [saving, setSaving] = useState(false);
  const earlierAt = when === 'earlier' ? backlogAt(dayOffset, hour, minute, period) : null;
  const ready = gender !== null && height !== null && pin !== null && (when === 'now' || earlierAt !== null);

  async function save() {
    if (!ready || saving || !gender || !height || !pin) {
      return;
    }
    setSaving(true);
    try {
      await addSighting({
        gender,
        height,
        at: earlierAt?.toISOString(),
        latitude: pin.latitude,
        longitude: pin.longitude,
      });
      setGender(null);
      setHeight(null);
      setWhen('now');
      setDayOffset(0);
      setHour('');
      setMinute('');
      setPeriod('PM');
      setPin(null);
    } finally {
      setSaving(false);
    }
  }

  if (which === 'sawme') {
    const fromSighting = new Set(
      sightings.flatMap((sighting) => peopleAtSighting(sighting).map((person) => person.id)),
    );
    const crushed = sawMe.filter((person) => noticedIds.includes(person.id));
    const open = sawMe.filter((person) => !noticedIds.includes(person.id));
    return (
      <>
        <Text style={styles.hint}>They saw you. Match if you want them on Date.</Text>
        {open.length === 0 && crushed.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
        {open.map((person) => (
          <SawMeCard key={person.id} person={person} fromSighting={fromSighting.has(person.id)} />
        ))}
        <Text style={styles.crushedTitle}>Matched</Text>
        {crushed.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
        {crushed.map((person) => (
          <SawMeCard key={person.id} person={person} fromSighting={fromSighting.has(person.id)} />
        ))}
      </>
    );
  }

  return (
    <>
      <Glass style={styles.form}>
        <Text style={styles.formLabel}>Gender</Text>
        <View style={styles.genders}>
          {genders.map((item) => (
            <Choice key={item} label={item} selected={gender === item} onPress={() => setGender(item)} />
          ))}
        </View>
        <Text style={[styles.formLabel, styles.formNext]}>Height</Text>
        <View style={styles.genders}>
          {heightChoices.map((item) => (
            <Choice
              key={item.id}
              label={item.label}
              selected={height === item.id}
              onPress={() => setHeight(item.id)}
            />
          ))}
        </View>
        <Text style={[styles.formLabel, styles.formNext]}>When</Text>
        <View style={styles.genders}>
          <Choice label="Just now" selected={when === 'now'} onPress={() => setWhen('now')} />
          <Choice label="Earlier" selected={when === 'earlier'} onPress={() => setWhen('earlier')} />
        </View>
        {when === 'earlier' ? (
          <>
            <View style={styles.days}>
              {backlogDays.map((offset) => (
                <Choice
                  key={offset}
                  label={dayLabel(offset)}
                  selected={dayOffset === offset}
                  onPress={() => setDayOffset(offset)}
                />
              ))}
            </View>
            <View style={styles.timeRow}>
              <TextInput
                value={hour}
                onChangeText={(value) => setHour(digits(value).slice(0, 2))}
                placeholder="3"
                placeholderTextColor="#8AA0A4"
                keyboardType="number-pad"
                style={styles.timeInput}
                accessibilityLabel="Hour"
              />
              <Text style={styles.timeColon}>:</Text>
              <TextInput
                value={minute}
                onChangeText={(value) => setMinute(digits(value).slice(0, 2))}
                placeholder="05"
                placeholderTextColor="#8AA0A4"
                keyboardType="number-pad"
                style={styles.timeInput}
                accessibilityLabel="Minute"
              />
              <Choice label="AM" selected={period === 'AM'} onPress={() => setPeriod('AM')} />
              <Choice label="PM" selected={period === 'PM'} onPress={() => setPeriod('PM')} />
            </View>
            {earlierAt === null && (hour.length > 0 || minute.length > 0) ? (
              <Text style={styles.formHint}>Pick a time that already happened.</Text>
            ) : null}
          </>
        ) : null}
        <Text style={[styles.formLabel, styles.formNext]}>Where</Text>
        <PinMap pin={pin} onPin={setPin} />
        <Text style={styles.formHint}>{pin ? 'Pin dropped. Tap the map to move it.' : 'Tap the map to drop a pin.'}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !ready || saving }}
          disabled={!ready || saving}
          onPress={() => void save()}
          style={({ pressed }) => [styles.addConfirm, (!ready || saving) && styles.addWaiting, pressed && ready && styles.pressed]}
        >
          <Text style={styles.addConfirmLabel}>{saving ? 'Adding' : 'Add'}</Text>
        </Pressable>
      </Glass>
      <Text style={styles.crushedTitle}>Crushed</Text>
      {sightings.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
      {sightings.map((sighting) => (
        <SightingCard key={sighting.id} sighting={sighting} onRemove={() => removeSighting(sighting.id)} />
      ))}
    </>
  );
}

function dayLabel(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() - offset);
  if (offset === 0) {
    return 'Today';
  }
  if (offset === 1) {
    return 'Yesterday';
  }
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

function digits(value: string) {
  return value.replace(/\D/g, '');
}

function backlogAt(dayOffset: number, hourText: string, minuteText: string, period: 'AM' | 'PM') {
  const hour12 = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isInteger(hour12) || hour12 < 1 || hour12 > 12) {
    return null;
  }
  if (!Number.isInteger(minute) || minute < 0 || minute > 59 || minuteText.length < 1) {
    return null;
  }
  const date = new Date();
  date.setDate(date.getDate() - dayOffset);
  date.setHours(period === 'PM' ? (hour12 % 12) + 12 : hour12 % 12, minute, 0, 0);
  if (date.getTime() > Date.now()) {
    return null;
  }
  return date;
}

function SawMeCard({ person, fromSighting }: { person: Person; fromSighting: boolean }) {
  const { noticedIds, toggleNoticed } = useSea();
  const liked = noticedIds.includes(person.id);
  const card = (
    <Glass style={styles.card}>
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
          <Text style={styles.meta}>{liked ? 'On your dates' : 'Saw you'}</Text>
          {fromSighting ? <Text style={styles.notice}>Potential match from I saw</Text> : null}
        </View>
      </Pressable>
      {liked ? null : (
        <Choice label="Match" selected={false} onPress={() => toggleNoticed(person.id)} />
      )}
    </Glass>
  );
  if (!liked) {
    return card;
  }
  return <SwipeToRemove onRemove={() => toggleNoticed(person.id)}>{card}</SwipeToRemove>;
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
      : { latitude: sighting.latitude, longitude: sighting.longitude };
  const found = peopleAtSighting(sighting);

  return (
    <SwipeToRemove onRemove={onRemove}>
      <Glass scheme="dark" tint={colors.sea} style={styles.sighting}>
        <Text style={styles.sightingTitle}>
          {sighting.gender} · {heightChoices.find((item) => item.id === sighting.height)?.label}
        </Text>
        <Text style={styles.metaLight}>{when}</Text>
        <Text style={styles.metaLight}>{found.length === 0 ? 'No match yet' : 'Found the potential match'}</Text>
        {spot ? <PinMap pin={spot} height={140} /> : null}
      </Glass>
    </SwipeToRemove>
  );
}

const styles = StyleSheet.create({
  genders: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  days: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    marginTop: space.md,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.sm,
    marginTop: space.md,
  },
  timeInput: {
    width: 64,
    minHeight: 44,
    backgroundColor: colors.card,
    color: colors.ink,
    borderRadius: 16,
    paddingHorizontal: space.md,
    fontSize: 17,
    textAlign: 'center',
  },
  timeColon: {
    color: colors.ink,
    ...type.heading,
  },
  form: {
    marginTop: space.sm,
    borderRadius: radius.lg,
    padding: space.lg,
  },
  formLabel: {
    marginBottom: space.sm,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  formNext: {
    marginTop: space.lg,
  },
  formHint: {
    marginTop: space.sm,
    fontSize: 14,
    color: colors.muted,
  },
  addConfirm: {
    marginTop: space.lg,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addWaiting: {
    opacity: 0.45,
  },
  addConfirmLabel: {
    color: colors.foam,
    fontSize: 16,
    fontWeight: '700',
  },
  hint: {
    marginTop: space.sm,
    fontSize: 14,
    color: colors.mist,
  },
  label: {
    marginTop: 14,
    marginBottom: space.sm,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.foam,
  },
  add: {
    marginTop: 14,
  },
  crushedTitle: {
    marginTop: 22,
    marginBottom: space.lg,
    ...type.heading,
    color: colors.foam,
  },
  empty: {
    marginTop: space.md,
    fontSize: 16,
    color: colors.mist,
  },
  sighting: {
    marginTop: space.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.mist,
    padding: space.lg,
    gap: space.xs,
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
    borderRadius: radius.lg,
    padding: space.md,
    marginTop: space.md,
  },
  personTap: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'center',
  },
  photo: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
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
  notice: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '700',
    color: colors.coral,
  },
  pressed: {
    opacity: 0.86,
  },
});
