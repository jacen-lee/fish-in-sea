import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Linking, Platform, type ImageSourcePropType } from 'react-native';
import { Contact, ContactField, requestPermissionsAsync } from 'expo-contacts';
import { profiles, type Gender, type Person } from '@/data/profiles';
import type { Prompt } from '@/data/prompts';
import { appleStillValid, refreshToken, revokeToken } from '@/logic/providerAuth';
import { clearSession, isExpired, loadSession, saveSession, type LoginMethod, type Provider, type Session, type StoredToken } from '@/logic/session';
import { useSocial } from '@/state/useSocial';
import { tap, success } from '@/logic/haptics';
import { buildPlan, parseList, sharedType, sharedWords, type Plan } from '@/logic/match';
import {
  bestMeeting,
  formatMeeting,
  harborSpot,
  meetingOptions,
  repairBooked,
  sameBooked,
  theirOpenings,
  type DateWindow,
} from '@/logic/meet';

export type Height = 'taller' | 'shorter' | 'same';

export const heightChoices: { id: Height; label: string }[] = [
  { id: 'taller', label: 'Taller' },
  { id: 'shorter', label: 'Shorter' },
  { id: 'same', label: 'Similar to Me' },
];

export type Sighting = {
  id: string;
  gender: Gender;
  height: Height;
  distance: string;
  direction: string;
  at: string;
  latitude: number | null;
  longitude: number | null;
};

export type SightingInput = {
  gender: Gender;
  height: Height;
  distance?: string;
  direction?: string;
  at?: string;
  latitude?: number | null;
  longitude?: number | null;
};

export type DeviceContact = {
  id: string;
  name: string;
};

export type FigureCrush = {
  id: string;
  name: string;
  company: string;
  photo: string | ImageSourcePropType | null;
  about: string;
};

export type TypeEntry = {
  id: string;
  name: string;
  adultPerformer: boolean;
  company: string;
};

export type ProfilePhoto = {
  id: string;
  source: string | ImageSourcePropType;
  caption: string;
};

export type Me = {
  name: string;
  age: string;
  height: string;
  meetAgeMin: string;
  meetAgeMax: string;
  gender: Gender | null;
  showMe: Gender[];
  photo: string | ImageSourcePropType | null;
  selfieAt: string | null;
  photos: ProfilePhoto[];
  interests: string;
  education: string;
  degree: string;
  work: string;
  jobTitle: string;
  hobby: string;
  datingGoal: string;
  prompts: Prompt[];
  types: TypeEntry[];
  goodAt: string;
  taste: string;
  character: string;
  availability: string[];
  faceChecked: boolean;
  latitude: number;
  longitude: number;
  radiusMiles: number;
};

export type { LoginMethod };

export type AccountSettings = {
  email: string;
  phone: string;
  password: string;
  notifyMatches: boolean;
  notifySawMe: boolean;
  notifyPlans: boolean;
  paused: boolean;
  discoverable: boolean;
  hideFromContacts: boolean;
  shareLocation: boolean;
};

type SeaValue = {
  loggedIn: boolean;
  loginMethod: LoginMethod | null;
  ready: boolean;
  sessionNote: string | null;
  logIn: (
    method: LoginMethod,
    identity?: {
      email?: string;
      password?: string;
      name?: string;
      token?: StoredToken;
      appleUser?: string;
      practiceNote?: string;
    },
  ) => void;
  signInNote: string | null;
  tokenFor: (provider: Exclude<Provider, 'apple'>) => StoredToken | undefined;
  setNetwork: (network: 'meta' | 'x', on: boolean, token?: StoredToken) => void;
  disconnectContacts: () => void;
  contactsDenied: boolean;
  account: AccountSettings;
  updateAccount: (patch: Partial<AccountSettings>) => void;
  logOut: () => void;
  deleteAccount: () => void;
  me: Me;
  updateMe: (patch: Partial<Me>) => void;
  toggleTime: (slot: string) => void;
  toggleShowMe: (gender: Gender) => void;
  people: Person[];
  known: Person[];
  deviceContacts: DeviceContact[];
  contactsNote: string | null;
  contactsOn: boolean;
  meta: boolean;
  x: boolean;
  connectContacts: () => Promise<void>;
  crushIds: string[];
  noticedIds: string[];
  toggleCrush: (id: string, source?: 'open' | 'private') => void;
  toggleNoticed: (id: string) => void;
  askedIds: string[];
  askToMeet: (id: string) => void;
  sightings: Sighting[];
  addSighting: (input: SightingInput) => Promise<void>;
  removeSighting: (id: string) => void;
  figures: FigureCrush[];
  addFigure: (figure: FigureCrush) => void;
  removeFigure: (id: string) => void;
  confirmPlan: (id: string) => void;
  swapPlan: (id: string) => void;
  changeSetTime: (id: string) => void;
  confirmSetTime: (id: string) => void;
  dateWindows: DateWindow[];
  addDateWindow: (window: Omit<DateWindow, 'id'>) => void;
  replaceDateWindows: (windows: Omit<DateWindow, 'id'>[]) => void;
  removeDateWindow: (id: string) => void;
  plans: Plan[];
  heldSlotKeys: string[];
  interestScore: (person: Person) => { interests: string[]; type: string[] };
  crushMatch: (person: Person) => string[];
  social: ReturnType<typeof useSocial>;
  blockPerson: (id: string) => void;
  unmatch: (id: string) => void;
  matchWith: Person | null;
  dismissMatch: () => void;
  introSeen: boolean;
  finishIntro: () => void;
};

const SeaContext = createContext<SeaValue | null>(null);

const emptyMe: Me = {
  name: '',
  age: '29',
  height: '',
  meetAgeMin: '18',
  meetAgeMax: '45',
  gender: null,
  showMe: [],
  photo: require('../../assets/me/selfie.jpg'),
  selfieAt: '2026-12-15T18:12:00.000Z',
  photos: [
    { id: 'harbor', source: require('../../assets/me/harbor.jpg'), caption: 'Morning at the harbor' },
    { id: 'cafe', source: require('../../assets/me/cafe.jpg'), caption: 'Coffee by the window' },
  ],
  interests: 'coffee, walking, live music',
  education: 'City College',
  degree: 'B.A. Studio Art',
  work: 'Bookshop',
  jobTitle: 'Bookseller',
  hobby: 'coffee, walking, live music',
  datingGoal: 'A relationship',
  prompts: [
    { id: 'A perfect Sunday looks like', question: 'A perfect Sunday looks like', answer: 'Coffee, a long walk, and nowhere to be.' },
  ],
  types: [
    { id: 'type-greta', name: 'Greta Lee', adultPerformer: false, company: '' },
    { id: 'type-dev', name: 'Dev Patel', adultPerformer: false, company: '' },
    { id: 'type-june', name: 'June Harbor', adultPerformer: true, company: 'North Studio' },
  ],
  goodAt: 'Finding a quiet table',
  taste: 'Dark coffee and window seats',
  character: 'Puts the phone away when sitting down',
  availability: ['Weekday evening', 'Saturday afternoon'],
  faceChecked: false,
  latitude: 37.8084,
  longitude: -122.4102,
  radiusMiles: 10,
};

function starterAccount(): AccountSettings {
  return {
    email: '',
    phone: '',
    password: '',
    notifyMatches: true,
    notifySawMe: true,
    notifyPlans: true,
    paused: false,
    discoverable: true,
    hideFromContacts: false,
    shareLocation: true,
  };
}

function freshMe(): Me {
  return {
    ...emptyMe,
    showMe: [...emptyMe.showMe],
    photos: emptyMe.photos.map((photo) => ({ ...photo })),
    prompts: emptyMe.prompts.map((prompt) => ({ ...prompt })),
    types: emptyMe.types.map((entry) => ({ ...entry })),
    availability: [...emptyMe.availability],
  };
}

const exampleSightings: Sighting[] = [
  {
    id: 'saw-coat',
    gender: 'Woman',
    height: 'taller',
    distance: 'Across the street',
    direction: 'North',
    at: '2026-12-15T16:40:00.000Z',
    latitude: 37.8084,
    longitude: -122.4102,
  },
  {
    id: 'saw-hoops',
    gender: 'Woman',
    height: 'same',
    distance: 'Down the block',
    direction: 'East',
    at: '2026-12-15T18:05:00.000Z',
    latitude: 37.8061,
    longitude: -122.4068,
  },
  {
    id: 'saw-jacket',
    gender: 'Man',
    height: 'shorter',
    distance: 'A few steps away',
    direction: 'West',
    at: '2026-12-14T23:15:00.000Z',
    latitude: 37.8099,
    longitude: -122.4144,
  },
  {
    id: 'saw-olive',
    gender: 'Man',
    height: 'taller',
    distance: 'Across the pier',
    direction: 'South',
    at: '2026-12-14T20:20:00.000Z',
    latitude: 37.8042,
    longitude: -122.4019,
  },
];

const practiceContacts: DeviceContact[] = [
  { id: 'contact-mina', name: 'Mina Chen' },
  { id: 'contact-andre', name: 'Andre Brooks' },
  { id: 'contact-priya', name: 'Priya Shah' },
  { id: 'contact-jonah', name: 'Jonah Ellis' },
  { id: 'contact-camille', name: 'Camille Ortiz' },
];

const exampleFigures: FigureCrush[] = [
  {
    id: 'fig-greta',
    name: 'Greta Lee',
    company: 'Past Lives',
    about: 'Actor',
    photo: require('../../assets/figures/greta.jpg'),
  },
  {
    id: 'fig-dev',
    name: 'Dev Patel',
    company: '',
    about: 'Actor',
    photo: require('../../assets/figures/dev.jpg'),
  },
  {
    id: 'fig-lupita',
    name: "Lupita Nyong'o",
    company: '',
    about: 'Actor',
    photo: require('../../assets/figures/lupita.jpg'),
  },
  {
    id: 'fig-pedro',
    name: 'Pedro Pascal',
    company: '',
    about: 'Actor',
    photo: require('../../assets/figures/pedro.jpg'),
  },
];

const starterWindows: DateWindow[] = [
  { id: 'win-monday', day: 'monday', start: 17 * 60 + 30, end: 21 * 60 },
  { id: 'win-saturday', day: 'saturday', start: 14 * 60 + 15, end: 17 * 60 },
];

function starterBooked() {
  const taken = new Set<string>();
  const booked: Record<string, string> = {};
  for (const id of ['mina', 'sasha', 'hana', 'mateo', 'river', 'june', 'sol', 'casper', 'nico', 'theo', 'miles']) {
    const person = profiles.find((item) => item.id === id);
    if (!person) {
      continue;
    }
    const meeting = bestMeeting(starterWindows, person, 0, taken);
    if (!meeting) {
      continue;
    }
    booked[id] = meeting.key;
    taken.add(meeting.key);
  }
  return booked;
}

const seedCrushIds = [
  'mina',
  'sasha',
  'hana',
  'nia',
  'leo',
  'contact-mina',
  'mateo',
  'river',
  'june',
  'sol',
  'casper',
  'ada',
  'nico',
  'theo',
  'andre',
  'quinn',
  'miles',
];

export function SeaProvider({ children }: { children: ReactNode }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginMethod, setLoginMethod] = useState<LoginMethod | null>(null);
  const [me, setMe] = useState<Me>(emptyMe);
  const [crushIds, setCrushIds] = useState<string[]>(seedCrushIds);
  const [crushFrom, setCrushFrom] = useState<Record<string, 'open' | 'private'>>(() =>
    Object.fromEntries(seedCrushIds.map((id) => [id, 'private'])),
  );
  const [noticedIds, setNoticedIds] = useState<string[]>([]);
  const [askedIds, setAskedIds] = useState<string[]>(['jonah', 'elise', 'priya']);
  const [confirmedIds, setConfirmedIds] = useState<string[]>([
    'mina',
    'sasha',
    'hana',
    'mateo',
    'river',
    'june',
    'sol',
    'casper',
    'nico',
    'theo',
    'miles',
  ]);
  const [timePick, setTimePick] = useState<Record<string, number>>({});
  const [booked, setBooked] = useState<Record<string, string>>(starterBooked);
  const [pending, setPending] = useState<Record<string, string>>({});
  const [deviceContacts, setDeviceContacts] = useState<DeviceContact[]>(practiceContacts);
  const [contactsNote, setContactsNote] = useState<string | null>(null);
  const [contactsOn, setContactsOn] = useState(true);
  const [facebook, setFacebook] = useState(true);
  const [instagram, setInstagram] = useState(true);
  const [sightings, setSightings] = useState<Sighting[]>(exampleSightings);
  const [figures, setFigures] = useState<FigureCrush[]>(exampleFigures);
  const [dateWindows, setDateWindows] = useState<DateWindow[]>(starterWindows);
  const [x, setX] = useState(true);
  const social = useSocial();
  const [ready, setReady] = useState(false);
  const [tokens, setTokens] = useState<Session['tokens']>({});
  const [appleUser, setAppleUser] = useState<string | undefined>();
  const [sessionNote, setSessionNote] = useState<string | null>(null);
  const [signInNote, setSignInNote] = useState<string | null>(null);
  const [contactsDenied, setContactsDenied] = useState(false);
  const [matchWith, setMatchWith] = useState<Person | null>(null);
  const [introSeen, setIntroSeen] = useState(false);
  const [account, setAccount] = useState<AccountSettings>(starterAccount);

  useEffect(() => {
    let live = true;
    void (async () => {
      const launchUrl = __DEV__ ? await Linking.getInitialURL() : null;
      if (launchUrl?.includes('autologin=1')) {
        setMe({ ...freshMe(), name: 'Jacen', showMe: ['Woman', 'Man'] });
        setLoginMethod('email');
        setIntroSeen(true);
        setLoggedIn(true);
        setReady(true);
        return;
      }
      const saved = await loadSession();
      if (!live) {
        return;
      }
      if (!saved) {
        setReady(true);
        return;
      }
      let note: string | null = null;
      if (saved.method === 'apple' && saved.appleUser && !(await appleStillValid(saved.appleUser))) {
        note = 'Your Apple sign-in was revoked. Log in again.';
      }
      const fresh = { ...saved.tokens };
      const connections = { ...saved.connections };
      for (const provider of ['google', 'meta', 'x'] as const) {
        const token = fresh[provider];
        if (!token || !isExpired(token)) {
          continue;
        }
        const next = await refreshToken(provider, token);
        if (next) {
          fresh[provider] = next;
          continue;
        }
        delete fresh[provider];
        if (provider === saved.method) {
          note = `Your ${provider === 'x' ? 'X' : provider[0].toUpperCase() + provider.slice(1)} sign-in expired. Log in again.`;
        } else if (provider === 'meta' || provider === 'x') {
          connections[provider] = false;
        }
      }
      if (!live) {
        return;
      }
      if (note) {
        await clearSession();
        setSessionNote(note);
        setReady(true);
        return;
      }
      setTokens(fresh);
      setAppleUser(saved.appleUser);
      setLoginMethod(saved.method);
      setAccount((current) => ({ ...current, email: saved.email ?? current.email }));
      if (saved.name) {
        setMe((current) => ({ ...current, name: current.name || (saved.name as string) }));
      }
      setFacebook(connections.meta);
      setInstagram(connections.meta);
      setX(connections.x);
      setIntroSeen(true);
      setLoggedIn(true);
      setReady(true);
    })();
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !loggedIn || !loginMethod) {
      return;
    }
    void saveSession({
      method: loginMethod,
      email: account.email || undefined,
      name: me.name || undefined,
      appleUser,
      tokens,
      connections: { meta: facebook && instagram, x },
      savedAt: Date.now(),
    });
  }, [ready, loggedIn, loginMethod, account.email, me.name, appleUser, tokens, facebook, instagram, x]);

  const [checkedWindows, setCheckedWindows] = useState<DateWindow[] | null>(null);
  if (checkedWindows !== dateWindows) {
    setCheckedWindows(dateWindows);
    setBooked((current) => {
      const next = repairBooked(current, dateWindows, profiles);
      return sameBooked(current, next) ? current : next;
    });
    setPending((current) => {
      const next: Record<string, string> = {};
      for (const [id, key] of Object.entries(current)) {
        const person = profiles.find((item) => item.id === id);
        if (person && meetingOptions(dateWindows, person).some((item) => item.key === key)) {
          next[id] = key;
        }
      }
      return sameBooked(current, next) ? current : next;
    });
  }

  const myInterests = parseList(me.hobby);

  function interestScore(person: Person) {
    return {
      interests: sharedWords(myInterests, person.interests),
      type: sharedType(
        me.types.map((entry) => entry.name).join(', '),
        person.type,
      ),
    };
  }

  function crushMatch(person: Person) {
    const selected = profiles.filter((item) => crushIds.includes(item.id));
    const figureNames = [
      ...me.types.map((entry) => entry.name),
      ...figures.map((figure) => figure.name),
      ...selected.flatMap((item) => item.type),
    ];
    return [
      ...new Set(
        sharedType(figureNames.join(', '), person.type).filter((name) => !/^a /i.test(name)),
      ),
    ];
  }

  function networkOn(person: Person) {
    if (person.network === 'facebook' || person.network === 'instagram') {
      return facebook && instagram;
    }
    return x;
  }

  function reasonFor(person: Person): Plan['reason'] | null {
    if (crushIds.includes(person.id) && person.crushesYou && networkOn(person)) {
      return 'crush';
    }
    if (person.noticedYou && noticedIds.includes(person.id)) {
      return 'nearby';
    }
    if (askedIds.includes(person.id)) {
      return 'alike';
    }
    return null;
  }

  const meetMin = ageBound(me.meetAgeMin, 18);
  const meetMax = Math.max(meetMin, ageBound(me.meetAgeMax, 99));
  const matchesMeet = (person: Person) =>
    me.showMe.includes(person.gender) &&
    (me.gender === null || person.interestedIn.includes(me.gender)) &&
    person.age >= meetMin &&
    person.age <= meetMax;
  const visible = profiles.filter((person) => !social.blockedIds.includes(person.id));
  const people = visible.filter(matchesMeet);
  const setDespiteGender = visible.filter(
    (person) =>
      !matchesMeet(person) &&
      confirmedIds.includes(person.id) &&
      person.readyToMeet &&
      person.age >= meetMin &&
      person.age <= meetMax,
  );
  const matchedSawYou = visible.filter(
    (person) => person.noticedYou && noticedIds.includes(person.id) && !matchesMeet(person),
  );
  const extraDates = new Map<string, Person>();
  for (const person of [...setDespiteGender, ...matchedSawYou]) {
    extraDates.set(person.id, person);
  }

  const known = people.filter(networkOn);

  const plans = [...people, ...extraDates.values()].flatMap((person) => {
    const kept = extraDates.has(person.id) && setDespiteGender.some((item) => item.id === person.id);
    const matched = person.noticedYou && noticedIds.includes(person.id);
    const reason = reasonFor(person) ?? (kept ? 'crush' : null);
    if (!reason) {
      return [];
    }
    const pinned = sightings.find((item) => item.latitude != null && item.longitude != null);
    const spot = pinned
      ? { latitude: pinned.latitude as number, longitude: pinned.longitude as number }
      : harborSpot;
    const confirmed = confirmedIds.includes(person.id);
    const taken = new Set<string>();
    for (const [id, key] of Object.entries(booked)) {
      if (id !== person.id) {
        taken.add(key);
      }
    }
    for (const [id, key] of Object.entries(pending)) {
      if (id !== person.id) {
        taken.add(key);
      }
    }
    const preview = pending[person.id];
    const previewOk =
      preview !== undefined && meetingOptions(dateWindows, person).some((item) => item.key === preview);
    const from =
      reason === 'nearby' ? 'Saw me' : reason === 'saw' ? 'I saw' : crushFrom[person.id] === 'open' ? 'Spark' : 'Private Crush';
    const plan = buildPlan(
      person,
      reason,
      from,
      dateWindows,
      timePick[person.id] ?? 0,
      confirmed,
      spot,
      taken,
      confirmed ? (previewOk ? preview : booked[person.id]) : undefined,
    );
    const conflicts = theirOpenings(person.availability).flatMap((option) => {
      const key = `${option.day}:${option.start}`;
      if (!taken.has(key)) {
        return [];
      }
      const holderId =
        Object.entries(booked).find(([, slot]) => slot === key)?.[0] ??
        Object.entries(pending).find(([, slot]) => slot === key)?.[0];
      const name = profiles.find((item) => item.id === holderId)?.name;
      if (!name) {
        return [];
      }
      return [{ key, label: formatMeeting(option.day, option.start), name }];
    });
    const nextPlan = {
      ...plan,
      timePending: previewOk && confirmed,
      conflicts: conflicts.length > 0 ? conflicts : undefined,
    };
    if (kept && !matched && nextPlan.status !== 'set') {
      return [];
    }
    return [nextPlan];
  });

  function toggleId(id: string, setIds: (value: (current: string[]) => string[]) => void) {
    setIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function notify(kind: 'match' | 'sawme' | 'plan', text: string, personId: string) {
    const allowed =
      kind === 'match' ? account.notifyMatches : kind === 'sawme' ? account.notifySawMe : account.notifyPlans;
    if (allowed) {
      social.addAlert(kind, text, personId);
    }
  }

  function signOutEverywhere() {
    for (const provider of ['google', 'meta', 'x'] as const) {
      const token = tokens[provider];
      if (token) {
        void revokeToken(provider, token);
      }
    }
    void clearSession();
    setTokens({});
    setAppleUser(undefined);
    setLoginMethod(null);
    setLoggedIn(false);
  }

  function unmatch(id: string) {
    const drop = (current: Record<string, string>) => {
      if (!(id in current)) {
        return current;
      }
      const next = { ...current };
      delete next[id];
      return next;
    };
    setCrushIds((current) => current.filter((item) => item !== id));
    setCrushFrom(drop as (current: Record<string, 'open' | 'private'>) => Record<string, 'open' | 'private'>);
    setNoticedIds((current) => current.filter((item) => item !== id));
    setAskedIds((current) => current.filter((item) => item !== id));
    setConfirmedIds((current) => current.filter((item) => item !== id));
    setBooked(drop);
    setPending(drop);
    social.dropThread(id);
  }

  const value: SeaValue = {
    loggedIn,
    loginMethod,
    ready,
    sessionNote,
    signInNote,
    logIn: (method, identity) => {
      setSessionNote(null);
      setSignInNote(identity?.practiceNote ?? null);
      setLoginMethod(method);
      setLoggedIn(true);
      setAppleUser(identity?.appleUser);
      if (identity?.token && method !== 'apple' && method !== 'email') {
        setTokens((current) => ({ ...current, [method]: identity.token }));
      }
      if (identity?.name && !(me.name ?? '').trim()) {
        setMe((current) => ({ ...current, name: identity.name as string }));
      }
      if (identity?.email || identity?.password) {
        setAccount((current) => ({
          ...current,
          email: identity.email?.trim() || current.email,
          password: identity.password ?? current.password,
        }));
      }
    },
    tokenFor: (provider) => tokens[provider],
    contactsDenied,
    account,
    updateAccount: (patch) => setAccount((current) => ({ ...current, ...patch })),
    logOut: () => {
      signOutEverywhere();
    },
    deleteAccount: () => {
      setMe(freshMe());
      setCrushIds(seedCrushIds);
      setCrushFrom(Object.fromEntries(seedCrushIds.map((id) => [id, 'private'])));
      setNoticedIds([]);
      setAskedIds(['jonah', 'elise', 'priya']);
      setConfirmedIds([
        'mina',
        'sasha',
        'hana',
        'mateo',
        'river',
        'june',
        'sol',
        'casper',
        'nico',
        'theo',
        'miles',
      ]);
      setTimePick({});
      setBooked(starterBooked());
      setPending({});
      setDeviceContacts(practiceContacts);
      setContactsNote(null);
      setContactsOn(true);
      setFacebook(true);
      setInstagram(true);
      setX(true);
      setSightings(exampleSightings);
      setFigures(exampleFigures);
      setDateWindows(starterWindows);
      setAccount(starterAccount());
      social.resetSocial();
      setMatchWith(null);
      setIntroSeen(false);
      signOutEverywhere();
    },
    me,
    updateMe: (patch) => setMe((current) => ({ ...current, ...patch })),
    toggleTime: (slot) =>
      setMe((current) => ({
        ...current,
        availability: current.availability.includes(slot)
          ? current.availability.filter((item) => item !== slot)
          : [...current.availability, slot],
      })),
    toggleShowMe: (gender) =>
      setMe((current) => ({
        ...current,
        showMe: current.showMe.includes(gender)
          ? current.showMe.filter((item) => item !== gender)
          : [...current.showMe, gender],
      })),
    people,
    known,
    deviceContacts,
    contactsNote,
    contactsOn,
    meta: facebook && instagram,
    x,
    connectContacts: async () => {
      if (Platform.OS === 'web') {
        setDeviceContacts(practiceContacts);
        setContactsOn(true);
        setContactsNote(null);
        return;
      }
      try {
        const permission = await requestPermissionsAsync();
        if (permission.status !== 'granted') {
          setContactsDenied(true);
          setContactsNote('Contacts access was not allowed. You can allow it in Settings.');
          return;
        }
        const details = await Contact.getAllDetails([ContactField.FULL_NAME], { limit: 40 });
        const next = details
          .map((item) => ({ id: item.id, name: item.fullName?.trim() ?? '' }))
          .filter((item) => item.name.length > 0);
        setContactsOn(true);
        setContactsDenied(false);
        if (next.length === 0) {
          setContactsNote('No named contacts on this phone.');
          return;
        }
        setDeviceContacts(next);
        setContactsNote(null);
      } catch {
        setContactsNote('Contacts could not be opened on this device.');
      }
    },
    setNetwork: (network, on, token) => {
      if (network === 'meta') {
        setFacebook(on);
        setInstagram(on);
      } else {
        setX(on);
      }
      if (on && token) {
        setTokens((current) => ({ ...current, [network]: token }));
        return;
      }
      if (!on && loginMethod !== network) {
        const old = tokens[network];
        if (old) {
          void revokeToken(network, old);
        }
        setTokens((current) => {
          const next = { ...current };
          delete next[network];
          return next;
        });
      }
    },
    disconnectContacts: () => {
      setContactsOn(false);
      setContactsNote(null);
      setContactsDenied(false);
    },
    crushIds,
    noticedIds,
    toggleCrush: (id, source = 'private') => {
      const removing = crushIds.includes(id);
      const person = profiles.find((item) => item.id === id);
      if (!removing && person?.crushesYou && networkOn(person)) {
        setMatchWith(person);
        success();
        notify('match', `${person.name.split(' ')[0]} also has a crush on you.`, id);
      } else {
        tap();
      }
      toggleId(id, setCrushIds);
      setCrushFrom((current) => {
        if (removing) {
          const next = { ...current };
          delete next[id];
          return next;
        }
        return { ...current, [id]: source };
      });
    },
    toggleNoticed: (id) => {
      const removing = noticedIds.includes(id);
      const noticed = profiles.find((item) => item.id === id);
      if (!removing && noticed?.noticedYou) {
        setMatchWith(noticed);
        success();
        notify('sawme', `${noticed.name.split(' ')[0]} noticed you too.`, id);
      }
      setNoticedIds((current) =>
        current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
      );
      if (!removing) {
        return;
      }
      const person = profiles.find((item) => item.id === id);
      const stillDated =
        !!person &&
        ((crushIds.includes(id) && person.crushesYou && networkOn(person)) || askedIds.includes(id));
      if (stillDated) {
        return;
      }
      setConfirmedIds((current) => current.filter((item) => item !== id));
      setBooked((current) => {
        if (!(id in current)) {
          return current;
        }
        const next = { ...current };
        delete next[id];
        return next;
      });
      setPending((current) => {
        if (!(id in current)) {
          return current;
        }
        const next = { ...current };
        delete next[id];
        return next;
      });
    },
    askedIds,
    askToMeet: (id) => setAskedIds((current) => (current.includes(id) ? current : [...current, id])),
    sightings,
    addSighting: async (input) => {
      const sighting: Sighting = {
        id: `${Date.now()}`,
        gender: input.gender,
        height: input.height,
        distance: input.distance?.trim() ?? '',
        direction: input.direction?.trim() ?? '',
        at: pastMoment(input.at),
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
      };
      setSightings((current) => [sighting, ...current]);
    },
    removeSighting: (id) => setSightings((current) => current.filter((item) => item.id !== id)),
    figures,
    addFigure: (figure) => {
      const name = figure.name.trim().toLowerCase();
      if (name.length === 0) {
        return;
      }
      setFigures((current) =>
        current.some((item) => item.name.toLowerCase() === name) ? current : [figure, ...current],
      );
      setMe((current) => {
        const already = current.types.some((entry) => entry.name.toLowerCase() === name);
        if (already) {
          return current;
        }
        return {
          ...current,
          types: [
            ...current.types,
            { id: figure.id, name: figure.name.trim(), adultPerformer: false, company: figure.company },
          ],
        };
      });
    },
    removeFigure: (id) => {
      const name = figures.find((figure) => figure.id === id)?.name.toLowerCase();
      setFigures((current) => current.filter((figure) => figure.id !== id));
      setMe((current) => ({
        ...current,
        types: current.types.filter(
          (entry) => entry.id !== id && entry.name.toLowerCase() !== name,
        ),
      }));
    },
    confirmPlan: (id) => {
      const person = profiles.find((item) => item.id === id);
      if (person && !confirmedIds.includes(id)) {
        notify('plan', `Your date with ${person.name.split(' ')[0]} is confirmed.`, id);
      }
      setConfirmedIds((current) => (current.includes(id) ? current : [...current, id]));
      if (!person) {
        return;
      }
      setBooked((current) => {
        if (current[id]) {
          return current;
        }
        const taken = new Set(Object.values(current));
        const meeting = bestMeeting(dateWindows, person, timePick[id] ?? 0, taken);
        if (!meeting) {
          return current;
        }
        return { ...current, [id]: meeting.key };
      });
    },
    swapPlan: (id) => {
      setTimePick((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
      setConfirmedIds((current) => current.filter((item) => item !== id));
      setBooked((current) => {
        if (!(id in current)) {
          return current;
        }
        const next = { ...current };
        delete next[id];
        return next;
      });
      setPending((current) => {
        if (!(id in current)) {
          return current;
        }
        const next = { ...current };
        delete next[id];
        return next;
      });
    },
    changeSetTime: (id) => {
      const person = profiles.find((item) => item.id === id);
      if (!person) {
        return;
      }
      const options = meetingOptions(dateWindows, person).filter((item) => {
        const owner = Object.entries(booked).find(([, key]) => key === item.key)?.[0];
        const pendingOwner = Object.entries(pending).find(([, key]) => key === item.key)?.[0];
        return (owner === undefined || owner === id) && (pendingOwner === undefined || pendingOwner === id);
      });
      if (options.length === 0) {
        return;
      }
      const currentKey = pending[id] ?? booked[id];
      const index = options.findIndex((item) => item.key === currentKey);
      const next = options[(index + 1) % options.length];
      setBooked((current) => ({ ...current, [id]: next.key }));
      setPending((current) => {
        if (!(id in current)) {
          return current;
        }
        const cleared = { ...current };
        delete cleared[id];
        return cleared;
      });
    },
    confirmSetTime: (id) => {
      const key = pending[id];
      if (!key) {
        return;
      }
      const owner = Object.entries(booked).find(([, slot]) => slot === key)?.[0];
      if (owner && owner !== id) {
        return;
      }
      setBooked((current) => ({ ...current, [id]: key }));
      setPending((current) => {
        if (!(id in current)) {
          return current;
        }
        const next = { ...current };
        delete next[id];
        return next;
      });
    },
    dateWindows,
    addDateWindow: (window) =>
      setDateWindows((current) =>
        current.some(
          (item) => item.day === window.day && item.start === window.start && item.end === window.end,
        )
          ? current
          : [...current, { ...window, id: `${window.day}-${window.start}-${window.end}` }],
      ),
    replaceDateWindows: (windows) =>
      setDateWindows(
        windows.map((window, index) => ({
          ...window,
          id: `${window.day}-${window.start}-${window.end}-${index}`,
        })),
      ),
    removeDateWindow: (id) => setDateWindows((current) => current.filter((item) => item.id !== id)),
    plans,
    heldSlotKeys: [...new Set([...Object.values(booked), ...Object.values(pending)])],
    interestScore,
    crushMatch,
    social,
    blockPerson: (id) => {
      social.blockPerson(id);
      unmatch(id);
    },
    unmatch,
    matchWith,
    dismissMatch: () => setMatchWith(null),
    introSeen,
    finishIntro: () => setIntroSeen(true),
  };

  return <SeaContext.Provider value={value}>{children}</SeaContext.Provider>;
}

function pastMoment(value: string | undefined) {
  const parsed = value ? Date.parse(value) : Number.NaN;
  if (!Number.isFinite(parsed) || parsed > Date.now()) {
    return new Date().toISOString();
  }
  return new Date(parsed).toISOString();
}

function ageBound(value: string, fallback: number) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }
  return Math.min(99, Math.max(18, Math.round(number)));
}

export function useSea() {
  const value = useContext(SeaContext);
  if (!value) {
    throw new Error('useSea must be used inside SeaProvider');
  }
  return value;
}
