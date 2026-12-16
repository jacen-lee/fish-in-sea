import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageSourcePropType,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { BrandMark } from '@/components/BrandMark';
import { AlertsBell } from '@/components/AlertsBell';
import { Glass } from '@/components/Glass';
import { Reveal } from '@/components/Motion';
import { CardSkeletons, EmptyState } from '@/components/States';
import { RealLifeCrushes } from '@/components/RealLifeCrushes';
import { SwipeToRemove } from '@/components/SwipeToRemove';
import { Screen } from '@/components/Screen';
import { Subtabs } from '@/components/Subtabs';
import { Choice } from '@/components/ui';
import { profiles, type Person } from '@/data/profiles';
import { findPeople, type FoundPerson } from '@/logic/findPerson';
import { useNetworks } from '@/logic/useNetworks';
import { useSea, type FigureCrush } from '@/state/sea';
import { colors, radius, space, type } from '@/theme';

export default function PeopleIKnowScreen() {
  const {
    deviceContacts,
    crushIds,
    toggleCrush,
    contactsOn,
    contactsNote,
    meta,
    x,
    account,
    people,
    figures,
    addFigure,
    removeFigure,
  } = useSea();
  const networks = useNetworks();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'private' | 'public' | 'real'>(
    params.tab === 'public' || params.tab === 'real' ? params.tab : 'private',
  );
  const [realLife, setRealLife] = useState<'saw' | 'sawme'>('saw');
  const [pendingCrush, setPendingCrush] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);
  const [peopleQuery, setPeopleQuery] = useState('');
  const contactItems = contactsOn && !account.hideFromContacts
    ? deviceContacts.map((contact) => ({
        id: contact.id,
        name: contact.name,
        source: 'Contacts',
        person: null as Person | null,
      }))
    : [];
  const socialItems = people
    .filter((person) => !person.noticedYou)
    .filter((person) => person.network === 'facebook' || person.network === 'instagram' || person.network === 'x')
    .map((person) => ({
      id: person.id,
      name: person.name,
      source: person.network === 'x' ? 'X' : 'Meta',
      person,
      connected: person.network === 'x' ? x : meta,
    }));
  const crushedPrivate = [...contactItems, ...socialItems]
    .filter((item) => crushIds.includes(item.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  const openPrivate = [
    ...contactItems.filter((item) => !crushIds.includes(item.id)),
    ...socialItems.filter((item) => item.connected && !crushIds.includes(item.id)),
  ].sort((a, b) => a.name.localeCompare(b.name));
  const pendingPeople = openPrivate.filter((item) => pendingCrush.includes(item.id));
  const query = peopleQuery.trim().toLowerCase();
  const knownPeople =
    searching && query.length > 0
      ? openPrivate.filter((item) => item.name.toLowerCase().includes(query))
      : openPrivate;

  function togglePending(id: string) {
    setPendingCrush((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function confirmCrushes() {
    for (const item of pendingPeople) {
      if (!crushIds.includes(item.id)) {
        toggleCrush(item.id, 'private');
      }
    }
    setPendingCrush([]);
  }

  return (
    <Screen corner={<AlertsBell />}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.titleBar}>
        <Text style={styles.title}>Crush</Text>
        <Subtabs
          tabs={[
            { id: 'private', label: 'Private Crush' },
            { id: 'public', label: 'Public Crush' },
            { id: 'real', label: 'Street Crush' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'real' ? (
          <Subtabs
            tabs={[
              { id: 'saw', label: 'I saw' },
              { id: 'sawme', label: 'Saw me' },
            ]}
            value={realLife}
            onChange={setRealLife}
          />
        ) : null}
      </View>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.page}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
      >
        {tab === 'private' ? (
          <>
        <View style={styles.connect}>
          {contactsOn ? null : (
            <Choice
              mark={<BrandMark name="contacts" size={18} onDark />}
              label="Contacts"
              selected={false}
              tone="sea"
              onPress={() => void networks.pressContacts()}
            />
          )}
          {meta ? null : (
            <Choice
              mark={<BrandMark name="meta" size={18} />}
              label="Meta"
              selected={false}
              tone="sea"
              onPress={() => void networks.press('meta')}
            />
          )}
          {x ? null : (
            <Choice
              mark={<BrandMark name="x" size={18} onDark />}
              label="X"
              selected={false}
              tone="sea"
              onPress={() => void networks.press('x')}
            />
          )}
        </View>
        {contactsNote ? <Text style={styles.note}>{contactsNote}</Text> : null}
        {networks.note ? <Text style={styles.note}>{networks.note}</Text> : null}
        <Text style={styles.section}>Crushed</Text>
        {crushedPrivate.length === 0 ? (
          <EmptyState icon="heart" title="No private crushes yet" body="Choose someone you know below and confirm." />
        ) : null}
        {crushedPrivate.map((item, index) => (
          <Reveal key={item.id} index={index}>
          <SwipeToRemove onRemove={() => toggleCrush(item.id)}>
            {item.person ? (
              <CrushRow person={item.person} source={item.source} marked onPress={() => undefined} />
            ) : (
              <NameRow
                name={item.name}
                source={item.source}
                marked
                photo={faceForName(item.name)}
                onPress={() => undefined}
              />
            )}
          </SwipeToRemove>
          </Reveal>
        ))}
        {openPrivate.length > 0 ? (
          <View style={styles.sectionRow}>
            <Text style={[styles.section, styles.sectionInRow]}>People you know</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setSearching((open) => !open);
                setPeopleQuery('');
              }}
              hitSlop={8}
              style={({ pressed }) => [styles.search, pressed && styles.pressed]}
            >
              <Text style={styles.searchLabel}>{searching ? 'Done' : 'Search'}</Text>
            </Pressable>
          </View>
        ) : null}
        {searching && openPrivate.length > 0 ? (
          <TextInput
            value={peopleQuery}
            onChangeText={setPeopleQuery}
            placeholder="Name"
            placeholderTextColor="#8AA0A4"
            autoCorrect={false}
            style={styles.searchInput}
          />
        ) : null}
        {openPrivate.length > 0 ? (
          <Text style={styles.note}>Choose someone, then confirm to add the crush.</Text>
        ) : null}
        {searching && query.length > 0 && knownPeople.length === 0 ? (
          <Text style={styles.note}>No one by that name.</Text>
        ) : null}
        {knownPeople.map((item) =>
          item.person ? (
            <CrushRow
              key={item.id}
              person={item.person}
              source={item.source}
              marked={pendingCrush.includes(item.id)}
              onPress={() => togglePending(item.id)}
            />
          ) : (
            <NameRow
              key={item.id}
              name={item.name}
              source={item.source}
              marked={pendingCrush.includes(item.id)}
              photo={faceForName(item.name)}
              onPress={() => togglePending(item.id)}
            />
          ),
        )}
          </>
        ) : null}

        {tab === 'public' ? (
          <>
        <FigureForm onAdd={addFigure} />
        <Text style={styles.section}>Crushed</Text>
        {figures.length === 0 ? (
          <EmptyState icon="heart" title="No public crushes yet" body="Find an actor, singer, or athlete you like." />
        ) : null}
        {figures.map((figure) => (
          <FigureRow key={figure.id} figure={figure} onRemove={() => removeFigure(figure.id)} />
        ))}
          </>
        ) : null}

        {tab === 'real' ? <RealLifeCrushes which={realLife} /> : null}
      </ScrollView>
      {tab === 'private' && pendingPeople.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={confirmCrushes}
          style={({ pressed }) => [styles.confirm, pressed && styles.pressed]}
        >
          <Text style={styles.confirmLabel}>
            {pendingPeople.length === 1
              ? `Confirm crush on ${pendingPeople[0].name}`
              : `Confirm ${pendingPeople.length} crushes`}
          </Text>
        </Pressable>
      ) : null}
      </KeyboardAvoidingView>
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
  const [offline, setOffline] = useState(false);

  async function find() {
    if (name.trim().length === 0 || finding) {
      return;
    }
    setFinding(true);
    setPicked(null);
    setOffline(false);
    try {
      const next = await findPeople(name, company);
      setMatches(next);
      setSearched(true);
    } catch {
      setMatches([]);
      setOffline(true);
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
    if (!picked) {
      return;
    }
    onAdd({
      id: `${Date.now()}`,
      name: picked.name,
      company: company.trim(),
      photo: photo ?? picked.photo,
      about: picked.about,
    });
    setName('');
    setCompany('');
    setPhoto(null);
    setMatches([]);
    setPicked(null);
    setSearched(false);
  }

  const ready = picked !== null;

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
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !ready }}
          disabled={!ready}
          onPress={add}
          style={({ pressed }) => [styles.addConfirm, !ready && styles.confirmWaiting, pressed && ready && styles.pressed]}
        >
          <Text style={styles.addConfirmLabel}>Add</Text>
        </Pressable>
      </View>
      {photo ? <Image source={{ uri: photo }} style={styles.preview} /> : null}
      {finding ? <CardSkeletons count={2} /> : null}
      {searched && !finding && offline ? (
        <Text style={styles.note}>Could not search. Check your connection and try again.</Text>
      ) : null}
      {searched && !finding && !offline && matches.length === 0 ? <Text style={styles.note}>No one found.</Text> : null}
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
    </View>
  );
}

function figureSource(photo: FigureCrush['photo']): ImageSourcePropType | null {
  if (!photo) {
    return null;
  }
  return typeof photo === 'string' ? { uri: photo } : photo;
}

function FigureRow({ figure, onRemove }: { figure: FigureCrush; onRemove: () => void }) {
  const detail = [figure.company, figure.about].filter((part) => part.length > 0).join(' · ');
  const source = figureSource(figure.photo);
  return (
    <SwipeToRemove onRemove={onRemove}>
      <Glass style={styles.card}>
        {source ? (
          <Image source={source} style={styles.avatar} />
        ) : (
          <View style={styles.letter}>
            <Text style={styles.letterText}>{figure.name.slice(0, 1)}</Text>
          </View>
        )}
        <View style={styles.copy}>
          <Text style={styles.name}>{figure.name}</Text>
          {detail ? <Text style={styles.place}>{detail}</Text> : null}
        </View>
      </Glass>
    </SwipeToRemove>
  );
}

function faceForName(name: string): ImageSourcePropType | null {
  const first = name.split(' ')[0]?.toLowerCase() ?? '';
  return profiles.find((person) => person.name.toLowerCase() === first)?.photo ?? null;
}

function NameRow({
  name,
  source,
  marked,
  photo = null,
  onPress,
}: {
  name: string;
  source: string;
  marked: boolean;
  photo?: ImageSourcePropType | null;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: marked }}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Glass tint={marked ? colors.blush : colors.card} style={styles.card}>
        <Check marked={marked} />
        {photo ? (
          <Image source={photo} style={styles.avatar} />
        ) : (
          <View style={styles.letter}>
            <Text style={styles.letterText}>{name.slice(0, 1)}</Text>
          </View>
        )}
        <View style={styles.copy}>
          <Text style={styles.name}>
            {name} · {source}
          </Text>
        </View>
      </Glass>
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
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Glass tint={marked ? colors.blush : colors.card} style={styles.card}>
      <Check marked={marked} />
      <Image source={person.photo} style={styles.avatar} />
      <View style={styles.copy}>
        <Text style={styles.name}>
          {person.name}, {person.age} · {source}
        </Text>
        <Text style={styles.place}>
          {person.place}, {person.city}
        </Text>
        {mutual ? <Text style={styles.status}>Match</Text> : null}
      </View>
      </Glass>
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
  flex: {
    flex: 1,
  },
  page: {
    paddingHorizontal: space.xl,
    paddingBottom: 32,
  },
  titleBar: {
    paddingHorizontal: space.xl,
    paddingTop: space.sm,
    backgroundColor: colors.sea,
  },
  title: {
    marginTop: space.xs,
    ...type.display,
    color: colors.foam,
  },
  section: {
    marginTop: 22,
    marginBottom: space.lg,
    ...type.heading,
    color: colors.foam,
  },
  sectionRow: {
    marginTop: 22,
    marginBottom: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  sectionInRow: {
    flex: 1,
    marginTop: 0,
    marginBottom: 0,
  },
  search: {
    minHeight: 44,
    justifyContent: 'center',
  },
  searchLabel: {
    color: colors.coral,
    fontSize: 17,
    fontWeight: '700',
  },
  searchInput: {
    minHeight: 48,
    marginBottom: space.sm,
    backgroundColor: colors.card,
    color: colors.ink,
    borderRadius: 16,
    paddingHorizontal: space.lg,
    fontSize: 17,
  },
  group: {
    marginTop: space.lg,
    marginBottom: space.sm,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  note: {
    marginTop: space.sm,
    marginBottom: space.sm,
    fontSize: 15,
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
  input: {
    minHeight: 52,
    backgroundColor: colors.card,
    color: colors.ink,
    borderRadius: 16,
    paddingHorizontal: space.lg,
    fontSize: 17,
  },
  confirm: {
    marginHorizontal: space.xl,
    marginBottom: space.md,
    minHeight: 56,
    borderRadius: radius.xl,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  confirmLabel: {
    color: colors.foam,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: 14,
  },
  addConfirm: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: radius.sm,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmWaiting: {
    opacity: 0.55,
  },
  addConfirmLabel: {
    color: colors.foam,
    ...type.label,
  },
  connect: {
    marginBottom: space.sm,
  },
  preview: {
    width: 72,
    height: 72,
    borderRadius: 16,
    marginTop: space.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  cardOn: {
    backgroundColor: colors.blush,
  },
  match: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 10,
  },
  matchOn: {
    backgroundColor: colors.blush,
  },
  pressed: {
    opacity: 0.86,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.border,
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
    borderRadius: radius.md,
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
    gap: space.xs,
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
