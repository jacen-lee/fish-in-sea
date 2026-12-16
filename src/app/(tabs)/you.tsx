import { useState, type ReactNode } from 'react';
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
import { Glass } from '@/components/Glass';
import { Screen } from '@/components/Screen';
import { Subtabs } from '@/components/Subtabs';
import { Choice } from '@/components/ui';
import { genderPlural, genders, type Gender } from '@/data/profiles';
import { formatWhen } from '@/logic/time';
import { formatWindow, meetDays, toMinutes, type DateWindow, type MeetDay } from '@/logic/meet';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

const datingGoals = ['A relationship', 'Something casual', 'New friends', 'Not sure yet'];

type AboutDraft = {
  age: string;
  height: string;
  meetAgeMin: string;
  meetAgeMax: string;
  gender: Gender | null;
  showMe: Gender[];
  education: string;
  degree: string;
  work: string;
  jobTitle: string;
  hobby: string;
  datingGoal: string;
  windows: DateWindow[];
};

export default function YouScreen() {
  const { me, updateMe, dateWindows, replaceDateWindows } = useSea();
  const [tab, setTab] = useState<'selfie' | 'photos' | 'about'>('selfie');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<AboutDraft | null>(null);
  const [adding, setAdding] = useState(false);
  const [taking, setTaking] = useState(false);
  const [cameraNote, setCameraNote] = useState<string | null>(null);

  async function takeSelfie() {
    if (taking) {
      return;
    }
    setTaking(true);
    setCameraNote(null);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setCameraNote('Camera access was not allowed.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        cameraType: ImagePicker.CameraType.front,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (result.canceled) {
        return;
      }
      updateMe({
        photo: result.assets[0].uri,
        selfieAt: new Date().toISOString(),
        faceChecked: true,
      });
    } catch {
      setCameraNote('The camera could not be opened.');
    } finally {
      setTaking(false);
    }
  }

  async function addPhoto() {
    if (adding) {
      return;
    }
    setAdding(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!result.canceled) {
        updateMe({
          photos: [
            ...me.photos,
            { id: `${Date.now()}`, source: result.assets[0].uri, caption: '' },
          ],
        });
      }
    } finally {
      setAdding(false);
    }
  }

  function startEdit() {
    setDraft({
      age: me.age,
      height: me.height ?? '',
      meetAgeMin: me.meetAgeMin,
      meetAgeMax: me.meetAgeMax,
      gender: me.gender,
      showMe: [...me.showMe],
      education: me.education,
      degree: me.degree,
      work: me.work,
      jobTitle: me.jobTitle,
      hobby: me.hobby,
      datingGoal: me.datingGoal,
      windows: dateWindows.map((window) => ({ ...window })),
    });
    setEditing(true);
  }

  function save() {
    if (!draft) {
      return;
    }
    const meetAgeMin = clampMeetAge(draft.meetAgeMin, 18);
    const meetAgeMax = clampMeetAge(draft.meetAgeMax, 45);
    updateMe({
      age: draft.age,
      height: (draft.height ?? '').trim(),
      meetAgeMin: String(Math.min(meetAgeMin, meetAgeMax)),
      meetAgeMax: String(Math.max(meetAgeMin, meetAgeMax)),
      gender: draft.gender,
      showMe: draft.showMe,
      education: draft.education,
      degree: draft.degree,
      work: draft.work,
      jobTitle: draft.jobTitle,
      hobby: draft.hobby,
      datingGoal: draft.datingGoal,
    });
    replaceDateWindows(draft.windows);
    setEditing(false);
  }

  function patchDraft(patch: Partial<AboutDraft>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  }

  const about = editing && draft ? draft : null;

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.titleBar}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {me.name.trim() || 'My Profile'}
          </Text>
          {tab === 'about' ? (
            <Pressable
              accessibilityRole="button"
              onPress={about ? save : startEdit}
              hitSlop={8}
              style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
            >
              <Text style={styles.editLabel}>{about ? 'Save' : 'Edit'}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.page}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
      >
        <Subtabs
          tabs={[
            { id: 'selfie', label: 'Profile Picture' },
            { id: 'photos', label: 'Photos' },
            { id: 'about', label: 'About' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'selfie' ? (
          <Glass style={styles.portrait}>
            {me.photo ? <Image source={photoSource(me.photo)} style={styles.profile} /> : null}
            <View style={styles.portraitFoot}>
              {me.selfieAt ? <Text style={styles.portraitWhen}>{formatWhen(me.selfieAt)}</Text> : null}
              <Pressable
                accessibilityRole="button"
                onPress={() => void takeSelfie()}
                style={({ pressed }) => [styles.retake, pressed && styles.pressed]}
              >
                <Text style={styles.retakeLabel}>
                  {taking ? 'Opening camera' : me.photo ? 'Change profile picture' : 'Add profile picture'}
                </Text>
              </Pressable>
              {cameraNote ? <Text style={styles.portraitWhen}>{cameraNote}</Text> : null}
            </View>
          </Glass>
        ) : null}

        {tab === 'photos' ? (
          <Panel title="Photos">
            <Text style={styles.panelHint}>Add a short description for each photo.</Text>
            {me.photos.map((photo) => (
              <View key={photo.id} style={styles.photoCard}>
                <Image source={photoSource(photo.source)} style={styles.photoImage} />
                <TextInput
                  value={photo.caption}
                  onChangeText={(caption) =>
                    updateMe({
                      photos: me.photos.map((item) =>
                        item.id === photo.id ? { ...item, caption: caption.slice(0, 80) } : item,
                      ),
                    })
                  }
                  placeholder="A short description"
                  placeholderTextColor="#8AA0A4"
                  maxLength={80}
                  style={styles.caption}
                />
              </View>
            ))}
            <Choice label={adding ? 'Adding' : 'Add a photo'} selected={false} onPress={() => void addPhoto()} />
          </Panel>
        ) : null}

        {tab === 'about' ? (
          <>
            <Panel>
              <View style={styles.pair}>
                <View style={styles.half}>
                  {about ? (
                    <>
                      <Text style={styles.lineLabel}>I am</Text>
                      <View style={styles.pills}>
                        {genders.map((gender) => (
                          <Choice
                            key={gender}
                            label={gender}
                            selected={about.gender === gender}
                            onPress={() => patchDraft({ gender })}
                          />
                        ))}
                      </View>
                    </>
                  ) : (
                    <ReadLine flush label="I am" value={me.gender ?? ''} />
                  )}
                </View>
                <View style={styles.half}>
                  {about ? (
                    <>
                      <Text style={styles.lineLabel}>I want to meet</Text>
                      <View style={styles.pills}>
                        {genders.map((gender) => (
                          <Choice
                            key={gender}
                            label={genderPlural[gender]}
                            selected={about.showMe.includes(gender)}
                            onPress={() =>
                              patchDraft({
                                showMe: about.showMe.includes(gender)
                                  ? about.showMe.filter((item) => item !== gender)
                                  : [...about.showMe, gender],
                              })
                            }
                          />
                        ))}
                      </View>
                    </>
                  ) : (
                    <ReadLine
                      flush
                      label="I want to meet"
                      value={me.showMe.map((gender) => genderPlural[gender]).join(', ')}
                    />
                  )}
                </View>
              </View>
              <View style={[styles.pair, styles.pairNext]}>
                <View style={styles.half}>
                  {about ? (
                    <Line
                      flush
                      label="My age"
                      value={about.age}
                      placeholder="18+"
                      keyboardType="number-pad"
                      onChangeText={(age) => patchDraft({ age: digits(age) })}
                    />
                  ) : (
                    <ReadLine flush label="My age" value={me.age} />
                  )}
                </View>
                <View style={styles.half}>
                  {about ? (
                    <>
                      <Text style={styles.lineLabel}>I want to meet</Text>
                      <View style={styles.ageRange}>
                        <TextInput
                          value={about.meetAgeMin}
                          onChangeText={(meetAgeMin) => patchDraft({ meetAgeMin: digits(meetAgeMin) })}
                          placeholder="18"
                          placeholderTextColor="#8AA0A4"
                          keyboardType="number-pad"
                          style={[styles.lineInput, styles.ageHalf]}
                        />
                        <Text style={styles.ageTo}>to</Text>
                        <TextInput
                          value={about.meetAgeMax}
                          onChangeText={(meetAgeMax) => patchDraft({ meetAgeMax: digits(meetAgeMax) })}
                          placeholder="45"
                          placeholderTextColor="#8AA0A4"
                          keyboardType="number-pad"
                          style={[styles.lineInput, styles.ageHalf]}
                        />
                      </View>
                    </>
                  ) : (
                    <ReadLine flush label="I want to meet" value={`${me.meetAgeMin}–${me.meetAgeMax}`} />
                  )}
                </View>
              </View>
              <View style={styles.pairNext}>
                {about ? (
                  <Line
                    flush
                    label="Height"
                    value={about.height ?? ''}
                    placeholder={`5'7"`}
                    onChangeText={(height) => patchDraft({ height })}
                  />
                ) : (
                  <ReadLine flush label="Height" value={me.height ?? ''} />
                )}
              </View>
            </Panel>
            <View style={styles.sideBySide}>
              <View style={styles.half}>
                <Panel fill title="Education">
                  {about ? (
                    <>
                      <Line
                        label="School"
                        value={about.education}
                        placeholder="Where you studied"
                        onChangeText={(education) => patchDraft({ education })}
                      />
                      <Line
                        label="Degree"
                        value={about.degree}
                        placeholder="B.A. Studio Art"
                        onChangeText={(degree) => patchDraft({ degree })}
                      />
                    </>
                  ) : (
                    <>
                      <ReadLine label="School" value={me.education} />
                      <ReadLine label="Degree" value={me.degree} />
                    </>
                  )}
                </Panel>
              </View>
              <View style={styles.half}>
                <Panel fill title="Work">
                  {about ? (
                    <>
                      <Line
                        label="Workplace"
                        value={about.work}
                        placeholder="Where you work"
                        onChangeText={(work) => patchDraft({ work })}
                      />
                      <Line
                        label="Job title"
                        value={about.jobTitle}
                        placeholder="Your title"
                        onChangeText={(jobTitle) => patchDraft({ jobTitle })}
                      />
                    </>
                  ) : (
                    <>
                      <ReadLine label="Workplace" value={me.work} />
                      <ReadLine label="Job title" value={me.jobTitle} />
                    </>
                  )}
                </Panel>
              </View>
            </View>
            <Panel title="Hobby">
              {about ? (
                <Line
                  value={about.hobby}
                  placeholder="coffee, walking, live music"
                  onChangeText={(hobby) => patchDraft({ hobby })}
                />
              ) : (
                <ReadLine value={me.hobby} />
              )}
            </Panel>
            <Panel title="Dating goal">
              {about ? (
                <View style={styles.pills}>
                  {datingGoals.map((goal) => (
                    <Choice
                      key={goal}
                      label={goal}
                      selected={about.datingGoal === goal}
                      onPress={() => patchDraft({ datingGoal: about.datingGoal === goal ? '' : goal })}
                    />
                  ))}
                </View>
              ) : (
                <ReadLine value={me.datingGoal} />
              )}
            </Panel>
            <MeetTimes
              editing={about !== null}
              windows={about ? about.windows : dateWindows}
              onWindows={(windows) => patchDraft({ windows })}
            />
          </>
        ) : null}

      </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function MeetTimes({
  editing,
  windows,
  onWindows,
}: {
  editing: boolean;
  windows: DateWindow[];
  onWindows: (windows: DateWindow[]) => void;
}) {
  const [day, setDay] = useState<MeetDay>('saturday');
  const [startHour, setStartHour] = useState('2');
  const [startMinute, setStartMinute] = useState('15');
  const [startPeriod, setStartPeriod] = useState<'AM' | 'PM'>('PM');
  const [endHour, setEndHour] = useState('5');
  const [endMinute, setEndMinute] = useState('00');
  const [endPeriod, setEndPeriod] = useState<'AM' | 'PM'>('PM');
  const [note, setNote] = useState<string | null>(null);

  function add() {
    const start = readClock(startHour, startMinute, startPeriod);
    const end = readClock(endHour, endMinute, endPeriod);
    if (start === null || end === null) {
      setNote('Use an hour from 1 to 12, and 00, 15, 30, or 45.');
      return;
    }
    if (end <= start) {
      setNote('The end needs to be after the start.');
      return;
    }
    onWindows([
      ...windows,
      { id: `${day}-${start}-${end}-${windows.length}`, day, start, end },
    ]);
    setNote(null);
  }

  return (
    <Panel title="Times you can meet">
      {editing ? <Text style={styles.panelHint}>Any day of the week. The smallest step is 15 minutes.</Text> : null}
      {editing ? (
        <>
          <View style={styles.pills}>
            {meetDays.map((item) => (
              <Choice
                key={item.id}
                label={item.short}
                selected={day === item.id}
                onPress={() => setDay(item.id)}
              />
            ))}
          </View>
          <ClockRow
            label="From"
            hour={startHour}
            minute={startMinute}
            period={startPeriod}
            onHour={setStartHour}
            onMinute={setStartMinute}
            onPeriod={setStartPeriod}
          />
          <ClockRow
            label="To"
            hour={endHour}
            minute={endMinute}
            period={endPeriod}
            onHour={setEndHour}
            onMinute={setEndMinute}
            onPeriod={setEndPeriod}
          />
          <Pressable
            accessibilityRole="button"
            onPress={add}
            style={({ pressed }) => [styles.addTime, pressed && styles.pressed]}
          >
            <Text style={styles.addTimeLabel}>Add this time</Text>
          </Pressable>
          {note ? <Text style={styles.panelHint}>{note}</Text> : null}
        </>
      ) : null}
      {windows.length === 0 ? <Text style={styles.panelHint}>None yet.</Text> : null}
      {windows.map((window) => (
        <View key={window.id} style={styles.window}>
          <Text style={styles.windowLabel}>{formatWindow(window)}</Text>
          {editing ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onWindows(windows.filter((item) => item.id !== window.id))}
              hitSlop={8}
            >
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          ) : null}
        </View>
      ))}
    </Panel>
  );
}

function ClockRow({
  label,
  hour,
  minute,
  period,
  onHour,
  onMinute,
  onPeriod,
}: {
  label: string;
  hour: string;
  minute: string;
  period: 'AM' | 'PM';
  onHour: (value: string) => void;
  onMinute: (value: string) => void;
  onPeriod: (value: 'AM' | 'PM') => void;
}) {
  return (
    <View style={styles.clock}>
      <Text style={styles.clockLabel}>{label}</Text>
      <TextInput
        value={hour}
        onChangeText={(value) => onHour(value.replace(/[^0-9]/g, '').slice(0, 2))}
        keyboardType="number-pad"
        placeholder="2"
        placeholderTextColor="#8AA0A4"
        style={styles.clockInput}
      />
      <Text style={styles.colon}>:</Text>
      <View style={styles.pills}>
        {['00', '15', '30', '45'].map((step) => (
          <Choice key={step} label={step} selected={minute === step} onPress={() => onMinute(step)} />
        ))}
      </View>
      <Choice label="AM" selected={period === 'AM'} onPress={() => onPeriod('AM')} />
      <Choice label="PM" selected={period === 'PM'} onPress={() => onPeriod('PM')} />
    </View>
  );
}

function readClock(hourText: string, minuteText: string, period: 'AM' | 'PM') {
  if (!/^\d{1,2}$/.test(hourText) || !/^\d{1,2}$/.test(minuteText)) {
    return null;
  }
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (hour < 1 || hour > 12 || ![0, 15, 30, 45].includes(minute)) {
    return null;
  }
  return toMinutes(hour, minute, period);
}

function digits(value: string) {
  return value.replace(/[^0-9]/g, '').slice(0, 2);
}

function clampMeetAge(value: string, fallback: number) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 18) {
    return fallback;
  }
  return Math.min(number, 99);
}

function photoSource(photo: string | ImageSourcePropType): ImageSourcePropType {
  return typeof photo === 'string' ? { uri: photo } : photo;
}

function Panel({ title, children, fill }: { title?: string; children: ReactNode; fill?: boolean }) {
  return (
    <Glass style={[styles.panel, fill && styles.panelFill]}>
      {title ? <Text style={styles.panelTitle}>{title}</Text> : null}
      {children}
    </Glass>
  );
}

function ReadLine({ label, value, flush }: { label?: string; value: string; flush?: boolean }) {
  return (
    <View style={[styles.line, flush && styles.lineFlush]}>
      {label ? <Text style={styles.lineLabel}>{label}</Text> : null}
      <Text style={styles.readValue}>{(value ?? '').trim() || '—'}</Text>
    </View>
  );
}

function Line({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  flush,
}: {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'number-pad';
  flush?: boolean;
}) {
  return (
    <View style={[styles.line, flush && styles.lineFlush]}>
      {label ? <Text style={styles.lineLabel}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8AA0A4"
        keyboardType={keyboardType}
        style={styles.lineInput}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  page: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  titleBar: {
    paddingHorizontal: 20,
    paddingTop: 8,
    backgroundColor: colors.sea,
  },
  kicker: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    flex: 1,
    marginTop: 4,
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  edit: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  editLabel: {
    color: colors.coral,
    fontSize: 17,
    fontWeight: '700',
  },
  readValue: {
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  portrait: {
    marginTop: 8,
    borderRadius: 28,
    overflow: 'hidden',
  },
  profile: {
    width: '100%',
    height: 420,
  },
  portraitFoot: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 6,
  },
  portraitWhen: {
    fontSize: 15,
    color: colors.muted,
  },
  retake: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
  },
  retakeLabel: {
    color: colors.coral,
    fontSize: 16,
    fontWeight: '700',
  },
  panel: {
    marginTop: 12,
    borderRadius: 24,
    padding: 16,
  },
  panelFill: {
    flex: 1,
  },
  panelTitle: {
    marginBottom: 4,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  panelHint: {
    marginTop: 4,
    marginBottom: 12,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  pair: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  sideBySide: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  pairNext: {
    marginTop: 18,
  },
  half: {
    flex: 1,
    minWidth: 0,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  line: {
    marginTop: 12,
  },
  lineFlush: {
    marginTop: 0,
  },
  lineLabel: {
    marginBottom: 6,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  lineInput: {
    minHeight: 48,
    backgroundColor: colors.foam,
    color: colors.ink,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 17,
  },
  ageRange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ageHalf: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 6,
    textAlign: 'center',
  },
  ageTo: {
    fontSize: 16,
    color: colors.muted,
  },
  photoCard: {
    marginTop: 12,
    marginBottom: 4,
  },
  photoImage: {
    width: '100%',
    height: 220,
    borderRadius: 18,
  },
  caption: {
    marginTop: 8,
    backgroundColor: colors.foam,
    color: colors.ink,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  note: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 15,
    lineHeight: 21,
    color: colors.mist,
  },
  field: {
    marginTop: 16,
  },
  label: {
    marginBottom: 8,
    marginTop: 8,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.foam,
  },
  hint: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mist,
  },
  input: {
    backgroundColor: colors.card,
    color: colors.ink,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  inputTall: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  times: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  addTime: {
    marginTop: 16,
    alignSelf: 'flex-start',
    backgroundColor: colors.coral,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addTimeLabel: {
    color: colors.foam,
    fontSize: 15,
    fontWeight: '700',
  },
  clock: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  clockLabel: {
    width: 44,
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  clockInput: {
    width: 56,
    backgroundColor: colors.foam,
    color: colors.ink,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 10,
    fontSize: 16,
    textAlign: 'center',
  },
  colon: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  window: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  windowLabel: {
    flex: 1,
    fontSize: 16,
    color: colors.ink,
  },
  remove: {
    color: colors.coral,
    fontSize: 15,
    fontWeight: '700',
  },
  check: {
    marginTop: 22,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.mist,
    padding: 16,
  },
  checkTitle: {
    color: colors.foam,
    fontSize: 16,
    fontWeight: '700',
  },
  checkBody: {
    marginTop: 6,
    color: colors.mist,
    fontSize: 14,
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.86,
  },
});
