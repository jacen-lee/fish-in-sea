import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { RealLifeCrushes } from '@/components/RealLifeCrushes';
import { Screen } from '@/components/Screen';
import { Subtabs } from '@/components/Subtabs';
import { Choice } from '@/components/ui';
import type { Person } from '@/data/profiles';
import { findPeople, type FoundPerson } from '@/logic/findPerson';
import { useSea, type FigureCrush } from '@/state/sea';
import { colors } from '@/theme';

export default function PeopleIKnowScreen() {
  const {
    known,
    deviceContacts,
    crushIds,
    toggleCrush,
    contactsOn,
    contactsNote,
    facebook,
    instagram,
    connectContacts,
    toggleFacebook,
    toggleInstagram,
    figures,
    addFigure,
    removeFigure,
  } = useSea();
  const [tab, setTab] = useState<'private' | 'public' | 'real'>('private');
  const [realLife, setRealLife] = useState<'saw' | 'sawme'>('saw');
  const facebookPeople = facebook ? known.filter((person) => person.network === 'facebook') : [];
  const instagramPeople = instagram ? known.filter((person) => person.network === 'instagram') : [];
  const peopleIKnow = [
    ...deviceContacts.map((contact) => ({
      id: contact.id,
      name: contact.name,
      source: 'Contacts',
      person: null as Person | null,
    })),
    ...facebookPeople.map((person) => ({
      id: person.id,
      name: person.name,
      source: 'Facebook',
      person,
    })),
    ...instagramPeople.map((person) => ({
      id: person.id,
      name: person.name,
      source: 'Instagram',
      person,
    })),
  ].sort((a, b) => a.name.localeCompare(b.name));
  const crushedPrivate = peopleIKnow.filter((item) => crushIds.includes(item.id));
  const openPrivate = peopleIKnow.filter((item) => !crushIds.includes(item.id));
  const selected =
    deviceContacts.filter((contact) => crushIds.includes(contact.id)).length +
    [...facebookPeople, ...instagramPeople].filter((person) => crushIds.includes(person.id)).length +
    figures.length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Crush</Text>
        <Text style={styles.count}>{selected === 0 ? 'None selected' : `${selected} selected`}</Text>
        <Subtabs
          tabs={[
            { id: 'private', label: 'Private crush' },
            { id: 'public', label: 'Public crush' },
            { id: 'real', label: 'Real life crush' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'private' ? (
          <>
        <View style={styles.connect}>
          {contactsOn ? null : (
            <Choice label="Connect" selected={false} tone="sea" onPress={() => void connectContacts()} />
          )}
          {facebook ? null : (
            <Choice label="Connect" selected={false} tone="sea" onPress={toggleFacebook} />
          )}
          {instagram ? null : (
            <Choice label="Connect" selected={false} tone="sea" onPress={toggleInstagram} />
          )}
        </View>
        {contactsNote ? <Text style={styles.note}>{contactsNote}</Text> : null}
        <Text style={styles.section}>Crushed</Text>
        {crushedPrivate.length === 0 ? <Text style={styles.note}>None yet.</Text> : null}
        {crushedPrivate.map((item) => (
          <View key={item.id} style={styles.crushed}>
            {item.person ? (
              <CrushRow
                person={item.person}
                source={item.source}
                marked
                onPress={() => toggleCrush(item.id)}
              />
            ) : (
              <NameRow name={item.name} source={item.source} marked onPress={() => toggleCrush(item.id)} />
            )}
            <Choice label="Remove" selected={false} onPress={() => toggleCrush(item.id)} />
          </View>
        ))}
        {openPrivate.map((item) =>
          item.person ? (
            <CrushRow
              key={item.id}
              person={item.person}
              source={item.source}
              marked={false}
              onPress={() => toggleCrush(item.id)}
            />
          ) : (
            <NameRow
              key={item.id}
              name={item.name}
              source={item.source}
              marked={false}
              onPress={() => toggleCrush(item.id)}
            />
          ),
        )}
          </>
        ) : null}

        {tab === 'public' ? (
          <>
        <FigureForm onAdd={addFigure} />
        <Text style={styles.section}>Crushed</Text>
        {figures.length === 0 ? <Text style={styles.note}>None yet.</Text> : null}
        {figures.map((figure) => (
          <FigureRow key={figure.id} figure={figure} onRemove={() => removeFigure(figure.id)} />
        ))}
          </>
        ) : null}

        {tab === 'real' ? (
          <>
        <Subtabs
          tabs={[
            { id: 'saw', label: 'I saw' },
            { id: 'sawme', label: 'Saw me' },
          ]}
          value={realLife}
          onChange={setRealLife}
        />
        <RealLifeCrushes which={realLife} />
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function FigureForm({ onAdd }: { onAdd: (figure: FigureCrush) => void }) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [matches, setMatches] = useState<FoundPerson[]>([]);
  const [picked, setPicked] = useState<FoundPerson | null>(null);
  const [searched, setSearched] = useState(false);
  const [finding, setFinding] = useState(false);

  async function find() {
    if (name.trim().length === 0 || finding) {
      return;
    }
    setFinding(true);
    setPicked(null);
    try {
      const next = await findPeople(name, company);
      setMatches(next);
      setSearched(true);
    } catch {
      setMatches([]);
      setSearched(true);
    } finally {
      setFinding(false);
    }
  }

  async function pickPicture() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  }

  function add() {
    const chosen = picked?.name ?? (searched && matches.length === 0 ? name.trim() : '');
    if (chosen.length === 0) {
      return;
    }
    onAdd({
      id: `${Date.now()}`,
      name: chosen,
      company: company.trim(),
      photo: photo ?? picked?.photo ?? null,
      about: picked?.about ?? '',
    });
    setName('');
    setCompany('');
    setPhoto(null);
    setMatches([]);
    setPicked(null);
    setSearched(false);
  }

  const ready = picked !== null || (searched && matches.length === 0 && name.trim().length > 0);

  return (
    <View>
      <Text style={styles.label}>Name</Text>
      <TextInput
        value={name}
        onChangeText={(value) => {
          setName(value);
          setPicked(null);
          setSearched(false);
          setMatches([]);
        }}
        placeholder="Greta Lee"
        placeholderTextColor="#8AA0A4"
        style={styles.input}
      />
      <Text style={styles.label}>Company</Text>
      <TextInput
        value={company}
        onChangeText={setCompany}
        placeholder="Optional"
        placeholderTextColor="#8AA0A4"
        style={styles.input}
      />
      <View style={styles.actions}>
        <Choice label={photo ? 'Picture added' : 'Picture'} selected={photo !== null} tone="sea" onPress={() => void pickPicture()} />
        <Choice label={finding ? 'Finding' : 'Find'} selected={false} tone="sea" onPress={() => void find()} />
      </View>
      {photo ? <Image source={{ uri: photo }} style={styles.preview} /> : null}
      {searched && matches.length === 0 ? <Text style={styles.note}>No one found.</Text> : null}
      {matches.map((person) => {
        const on = picked?.name === person.name && picked.about === person.about;
        return (
          <Pressable
            key={`${person.name}:${person.about}`}
            accessibilityRole="button"
            onPress={() => setPicked(person)}
            style={({ pressed }) => [styles.match, on && styles.matchOn, pressed && styles.pressed]}
          >
            {person.photo ? (
              <Image source={{ uri: person.photo }} style={styles.avatar} />
            ) : (
              <View style={styles.letter}>
                <Text style={styles.letterText}>{person.name.slice(0, 1)}</Text>
              </View>
            )}
            <View style={styles.copy}>
              <Text style={styles.name}>{person.name}</Text>
              {person.about ? <Text style={styles.place}>{person.about}</Text> : null}
            </View>
          </Pressable>
        );
      })}
      <View style={styles.actions}>
        <Choice label="Add" selected={ready} tone="sea" onPress={add} />
      </View>
    </View>
  );
}

function FigureRow({ figure, onRemove }: { figure: FigureCrush; onRemove: () => void }) {
  const detail = [figure.company, figure.about].filter((part) => part.length > 0).join(' · ');
  return (
    <View style={styles.card}>
      {figure.photo ? (
        <Image source={{ uri: figure.photo }} style={styles.avatar} />
      ) : (
        <View style={styles.letter}>
          <Text style={styles.letterText}>{figure.name.slice(0, 1)}</Text>
        </View>
      )}
      <View style={styles.copy}>
        <Text style={styles.name}>{figure.name}</Text>
        {detail ? <Text style={styles.place}>{detail}</Text> : null}
        <Choice label="Remove" selected={false} onPress={onRemove} />
      </View>
    </View>
  );
}

function NameRow({
  name,
  source,
  marked,
  onPress,
}: {
  name: string;
  source: string;
  marked: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: marked }}
      onPress={onPress}
      style={({ pressed }) => [styles.card, marked && styles.cardOn, pressed && styles.pressed]}
    >
      <Check marked={marked} />
      <View style={styles.letter}>
        <Text style={styles.letterText}>{name.slice(0, 1)}</Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.name}>
          {name} · {source}
        </Text>
      </View>
    </Pressable>
  );
}

function CrushRow({
  person,
  source,
  marked,
  onPress,
}: {
  person: Person;
  source: string;
  marked: boolean;
  onPress: () => void;
}) {
  const mutual = marked && person.crushesYou;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: marked }}
      onPress={onPress}
      style={({ pressed }) => [styles.card, marked && styles.cardOn, pressed && styles.pressed]}
    >
      <Check marked={marked} />
      <Image source={person.photo} style={styles.avatar} />
      <View style={styles.copy}>
        <Text style={styles.name}>
          {person.name}, {person.age} · {source}
        </Text>
        <Text style={styles.place}>{person.place}</Text>
        {mutual ? <Text style={styles.status}>Match</Text> : null}
      </View>
    </Pressable>
  );
}

function Check({ marked }: { marked: boolean }) {
  return (
    <View style={[styles.check, marked && styles.checkOn]}>
      {marked ? <Text style={styles.checkMark}>✓</Text> : null}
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
  group: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  count: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: '700',
    color: colors.foam,
  },
  crushed: {
    gap: 8,
    marginTop: 12,
  },
  note: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 15,
    color: colors.mist,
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
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  connect: {
    marginBottom: 8,
  },
  preview: {
    width: 72,
    height: 72,
    borderRadius: 16,
    marginTop: 12,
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
  match: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    marginTop: 10,
  },
  matchOn: {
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
    width: 72,
    height: 72,
    borderRadius: 18,
  },
  letter: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  place: {
    color: colors.muted,
    fontSize: 14,
  },
  status: {
    fontSize: 13,
    color: colors.muted,
  },
});
