import { createContext, useContext, useState, type ReactNode } from 'react';
import { Platform, type ImageSourcePropType } from 'react-native';
import { Contact, ContactField, requestPermissionsAsync } from 'expo-contacts';
import * as Location from 'expo-location';
import { profiles, type Gender, type Person } from '@/data/profiles';
import { buildPlan, parseList, sharedType, sharedWords, type Plan } from '@/logic/match';

export type Sighting = {
  id: string;
  gender: Gender;
  wearing: string;
  distance: string;
  direction: string;
  at: string;
  latitude: number | null;
  longitude: number | null;
};

export type SightingInput = {
  gender: Gender;
  wearing: string;
  distance: string;
  direction: string;
};

export type DeviceContact = {
  id: string;
  name: string;
};

export type FigureCrush = {
  id: string;
  name: string;
  company: string;
  photo: string | null;
  about: string;
};

export type TypeEntry = {
  id: string;
  name: string;
  adultPerformer: boolean;
  company: string;
};

export type Me = {
  name: string;
  age: string;
  gender: Gender | null;
  showMe: Gender[];
  photo: string | ImageSourcePropType | null;
  selfieAt: string | null;
  photos: (string | ImageSourcePropType)[];
  interests: string;
  types: TypeEntry[];
  goodAt: string;
  taste: string;
  character: string;
  wearing: string;
  availability: string[];
  faceChecked: boolean;
};

type SeaValue = {
  me: Me;
  updateMe: (patch: Partial<Me>) => void;
  toggleTime: (slot: string) => void;
  toggleShowMe: (gender: Gender) => void;
  people: Person[];
  known: Person[];
  deviceContacts: DeviceContact[];
  contactsNote: string | null;
  contactsOn: boolean;
  facebook: boolean;
  instagram: boolean;
  connectContacts: () => Promise<void>;
  toggleFacebook: () => void;
  toggleInstagram: () => void;
  crushIds: string[];
  noticedIds: string[];
  toggleCrush: (id: string) => void;
  toggleNoticed: (id: string) => void;
  askedIds: string[];
  askToMeet: (id: string) => void;
  sightings: Sighting[];
  addSighting: (input: SightingInput) => Promise<void>;
  figures: FigureCrush[];
  addFigure: (figure: FigureCrush) => void;
  removeFigure: (id: string) => void;
  confirmPlan: (id: string) => void;
  swapPlan: (id: string) => void;
  plans: Plan[];
  interestScore: (person: Person) => { interests: string[]; type: string[] };
  crushMatch: (person: Person) => string[];
};

const SeaContext = createContext<SeaValue | null>(null);

const emptyMe: Me = {
  name: '',
  age: '29',
  gender: null,
  showMe: ['Woman', 'Man'],
  photo: require('../../assets/people/quinn.jpg'),
  selfieAt: '2026-12-15T18:12:00.000Z',
  photos: [
    require('../../assets/people/sol.jpg'),
    require('../../assets/people/river.jpg'),
    require('../../assets/people/quinn.jpg'),
  ],
  interests: 'coffee, walking, live music',
  types: [
    { id: 'type-greta', name: 'Greta Lee', adultPerformer: false, company: '' },
    { id: 'type-dev', name: 'Dev Patel', adultPerformer: false, company: '' },
    { id: 'type-june', name: 'June Harbor', adultPerformer: true, company: 'North Studio' },
  ],
  goodAt: 'Finding a quiet table',
  taste: 'Dark coffee and window seats',
  character: 'Puts the phone away when sitting down',
  wearing: '',
  availability: ['Weekday evening', 'Saturday afternoon'],
  faceChecked: false,
};

const exampleSightings: Sighting[] = [
  {
    id: 'saw-coat',
    gender: 'Woman',
    wearing: 'Camel coat, red scarf',
    distance: 'Across the street',
    direction: 'North',
    at: '2026-12-15T16:40:00.000Z',
    latitude: 37.8084,
    longitude: -122.4102,
  },
  {
    id: 'saw-hoops',
    gender: 'Woman',
    wearing: 'Black coat, silver hoops',
    distance: 'Down the block',
    direction: 'East',
    at: '2026-12-15T18:05:00.000Z',
    latitude: 37.8061,
    longitude: -122.4068,
  },
  {
    id: 'saw-jacket',
    gender: 'Man',
    wearing: 'Navy jacket, white sneakers',
    distance: 'A few steps away',
    direction: 'West',
    at: '2026-12-14T23:15:00.000Z',
    latitude: 37.8099,
    longitude: -122.4144,
  },
  {
    id: 'saw-olive',
    gender: 'Man',
    wearing: 'Olive jacket',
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
  { id: 'fig-greta', name: 'Greta Lee', company: 'Past Lives', about: 'Actor', photo: null },
  { id: 'fig-dev', name: 'Dev Patel', company: '', about: 'Actor', photo: null },
  { id: 'fig-lupita', name: "Lupita Nyong'o", company: '', about: 'Actor', photo: null },
  { id: 'fig-pedro', name: 'Pedro Pascal', company: '', about: 'Actor', photo: null },
];

export function SeaProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me>(emptyMe);
  const [crushIds, setCrushIds] = useState<string[]>(['mina', 'sasha', 'hana', 'nia', 'leo', 'contact-mina']);
  const [noticedIds, setNoticedIds] = useState<string[]>(['noor']);
  const [askedIds, setAskedIds] = useState<string[]>(['jonah', 'elise', 'priya']);
  const [confirmedIds, setConfirmedIds] = useState<string[]>(['mina', 'sasha', 'hana']);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [deviceContacts, setDeviceContacts] = useState<DeviceContact[]>(practiceContacts);
  const [contactsNote, setContactsNote] = useState<string | null>(null);
  const [contactsOn, setContactsOn] = useState(false);
  const [facebook, setFacebook] = useState(true);
  const [instagram, setInstagram] = useState(true);
  const [sightings, setSightings] = useState<Sighting[]>(exampleSightings);
  const [figures, setFigures] = useState<FigureCrush[]>(exampleFigures);

  const myInterests = parseList(me.interests);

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
    const sharedFigures = sharedType(figureNames.join(', '), person.type).filter(
      (name) => !/^a /i.test(name),
    );
    const sharedPeople = (person.crushOn ?? [])
      .filter((id) => crushIds.includes(id) && id !== person.id)
      .map((id) => profiles.find((item) => item.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    return [...new Set([...sharedFigures, ...sharedPeople])];
  }

  function networkOn(person: Person) {
    return person.network === 'facebook' ? facebook : instagram;
  }

  function reasonFor(person: Person): Plan['reason'] | null {
    if (crushIds.includes(person.id) && person.crushesYou && networkOn(person)) {
      return 'crush';
    }
    if (noticedIds.includes(person.id) && person.noticedYou) {
      return 'nearby';
    }
    if (askedIds.includes(person.id)) {
      return 'alike';
    }
    return null;
  }

  const people = profiles.filter(
    (person) =>
      me.showMe.includes(person.gender) &&
      (me.gender === null || person.interestedIn.includes(me.gender)),
  );

  const known = people.filter(networkOn);

  const plans = people.flatMap((person) => {
    const reason = reasonFor(person);
    if (!reason) {
      return [];
    }
    return [buildPlan(person, reason, me.availability, skipped, confirmedIds.includes(person.id))];
  });

  function toggleId(id: string, setIds: (value: (current: string[]) => string[]) => void) {
    setIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  const value: SeaValue = {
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
    facebook,
    instagram,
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
          setContactsNote('Contacts access was not allowed.');
          return;
        }
        const details = await Contact.getAllDetails([ContactField.FULL_NAME], { limit: 40 });
        const next = details
          .map((item) => ({ id: item.id, name: item.fullName?.trim() ?? '' }))
          .filter((item) => item.name.length > 0);
        setContactsOn(true);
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
    toggleFacebook: () => setFacebook((current) => !current),
    toggleInstagram: () => setInstagram((current) => !current),
    crushIds,
    noticedIds,
    toggleCrush: (id) => toggleId(id, setCrushIds),
    toggleNoticed: (id) => toggleId(id, setNoticedIds),
    askedIds,
    askToMeet: (id) => setAskedIds((current) => (current.includes(id) ? current : [...current, id])),
    sightings,
    addSighting: async (input) => {
      const spot = await readSpot();
      const sighting: Sighting = {
        id: `${Date.now()}`,
        gender: input.gender,
        wearing: input.wearing.trim(),
        distance: input.distance.trim(),
        direction: input.direction.trim(),
        at: new Date().toISOString(),
        latitude: spot?.latitude ?? null,
        longitude: spot?.longitude ?? null,
      };
      setSightings((current) => [sighting, ...current]);
    },
    figures,
    addFigure: (figure) => {
      setFigures((current) => [figure, ...current]);
      setMe((current) => {
        const already = current.types.some(
          (entry) => entry.name.toLowerCase() === figure.name.toLowerCase(),
        );
        if (already) {
          return current;
        }
        return {
          ...current,
          types: [
            ...current.types,
            { id: figure.id, name: figure.name, adultPerformer: false, company: figure.company },
          ],
        };
      });
    },
    removeFigure: (id) => {
      setFigures((current) => current.filter((figure) => figure.id !== id));
      setMe((current) => ({
        ...current,
        types: current.types.filter((entry) => entry.id !== id),
      }));
    },
    confirmPlan: (id) =>
      setConfirmedIds((current) => (current.includes(id) ? current : [...current, id])),
    swapPlan: (id) => {
      const plan = plans.find((item) => item.person.id === id);
      if (!plan?.slot) {
        return;
      }
      setSkipped((current) => [...current, `${id}:${plan.slot}`]);
      setConfirmedIds((current) => current.filter((item) => item !== id));
    },
    plans,
    interestScore,
    crushMatch,
  };

  return <SeaContext.Provider value={value}>{children}</SeaContext.Provider>;
}

async function readSpot(): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      return null;
    }
    const position = await new Promise<Location.LocationObject | null>((resolve) => {
      const timer = setTimeout(() => resolve(null), 8000);
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
        .then((value) => {
          clearTimeout(timer);
          resolve(value);
        })
        .catch(() => {
          clearTimeout(timer);
          resolve(null);
        });
    });
    if (!position) {
      return null;
    }
    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch {
    return null;
  }
}

export function useSea() {
  const value = useContext(SeaContext);
  if (!value) {
    throw new Error('useSea must be used inside SeaProvider');
  }
  return value;
}
