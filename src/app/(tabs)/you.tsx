import { useState, type ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { BrandMark, type BrandName } from '@/components/BrandMark';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/Motion';
import { Screen } from '@/components/Screen';
import { Subtabs } from '@/components/Subtabs';
import { Choice } from '@/components/ui';
import { genderPlural, genders, type Gender } from '@/data/profiles';
import { promptQuestions, type Prompt } from '@/data/prompts';
import { formatWhen } from '@/logic/time';
import { useNetworks } from '@/logic/useNetworks';
import { formatWindow, meetDays, toMinutes, type DateWindow, type MeetDay } from '@/logic/meet';
import { useSea } from '@/state/sea';
import { colors, radius, space, type } from '@/theme';
import { photoSource } from '@/logic/photo';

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
  prompts: Prompt[];
  windows: DateWindow[];
};

export default function YouScreen() {
  const {
    me,
    updateMe,
    dateWindows,
    replaceDateWindows,
    logOut,
    deleteAccount,
    contactsOn,
    contactsNote,
    meta,
    x,
    loginMethod,
    account,
    updateAccount,
    toggleShowMe,
    social,
  } = useSea();
  const networks = useNetworks();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordNote, setPasswordNote] = useState<string | null>(null);
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'photos' | 'about' | 'account'>(
    params.tab === 'about' || params.tab === 'account' ? params.tab : 'photos',
  );
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<AboutDraft | null>(null);
  const [adding, setAdding] = useState(false);
  const [taking, setTaking] = useState(false);
  const [cameraNote, setCameraNote] = useState<string | null>(null);

  function closePasswordForm() {
    setChangingPassword(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  function savePassword() {
    if (account.password.length > 0 && currentPassword !== account.password) {
      setPasswordNote('The current password is not right.');
      return;
    }
    if (newPassword.length === 0) {
      setPasswordNote('Enter a new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordNote('The new passwords do not match.');
      return;
    }
    updateAccount({ password: newPassword });
    closePasswordForm();
    setPasswordNote('Password changed.');
  }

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

  function movePhoto(index: number, delta: number) {
    const list = [...(me.photos ?? [])];
    const to = index + delta;
    if (to < 0 || to >= list.length) {
      return;
    }
    [list[index], list[to]] = [list[to], list[index]];
    updateMe({ photos: list });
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
            ...(me.photos ?? []),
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
      prompts: (me.prompts ?? []).map((prompt) => ({ ...prompt })),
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
      prompts: draft.prompts.filter((prompt) => prompt.answer.trim().length > 0),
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
            {(me.name ?? '').trim() || 'My Profile'}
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
        <Subtabs
          tabs={[
            { id: 'photos', label: 'Photos' },
            { id: 'about', label: 'About Me' },
            { id: 'account', label: 'Account' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.page}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
      >
        {tab === 'photos' ? (
          <>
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
                  {taking ? 'Opening camera' : me.photo ? 'Change profile photo' : 'Add profile photo'}
                </Text>
              </Pressable>
              {cameraNote ? <Text style={styles.portraitWhen}>{cameraNote}</Text> : null}
            </View>
          </Glass>
          <Panel title="Other Photos">
            <Text style={styles.panelHint}>Add a short description for each photo.</Text>
            {(me.photos ?? []).map((photo, index, all) => (
              <View key={photo.id} style={styles.photoCard}>
                <Image source={photoSource(photo.source)} style={styles.photoImage} />
                <View style={styles.photoTools}>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Move photo earlier"
                    accessibilityState={{ disabled: index === 0 }}
                    disabled={index === 0}
                    onPress={() => movePhoto(index, -1)}
                    style={[styles.photoTool, index === 0 && styles.photoToolOff]}
                  >
                    <Icon name="up" size={18} color={colors.ink} />
                  </PressableScale>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Move photo later"
                    accessibilityState={{ disabled: index === all.length - 1 }}
                    disabled={index === all.length - 1}
                    onPress={() => movePhoto(index, 1)}
                    style={[styles.photoTool, index === all.length - 1 && styles.photoToolOff]}
                  >
                    <Icon name="down" size={18} color={colors.ink} />
                  </PressableScale>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Remove photo"
                    onPress={() => updateMe({ photos: all.filter((item) => item.id !== photo.id) })}
                    style={styles.photoTool}
                  >
                    <Icon name="close" size={18} color={colors.coral} />
                  </PressableScale>
                </View>
                <TextInput
                  value={photo.caption}
                  onChangeText={(caption) =>
                    updateMe({
                      photos: (me.photos ?? []).map((item) =>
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
          </>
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
            <Panel title="Prompts">
              {about ? (
                <>
                  {about.prompts.map((prompt, index) => (
                    <View key={prompt.id} style={styles.promptBlock}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Change prompt"
                        onPress={() => {
                          const next = promptQuestions[(promptQuestions.indexOf(prompt.question) + 1) % promptQuestions.length];
                          patchDraft({
                            prompts: about.prompts.map((item, at) =>
                              at === index ? { ...item, question: next } : item,
                            ),
                          });
                        }}
                      >
                        <Text style={styles.promptQuestion}>{prompt.question}</Text>
                        <Text style={styles.promptSwap}>Tap to change the question</Text>
                      </Pressable>
                      <TextInput
                        value={prompt.answer}
                        onChangeText={(answer) =>
                          patchDraft({
                            prompts: about.prompts.map((item, at) =>
                              at === index ? { ...item, answer: answer.slice(0, 140) } : item,
                            ),
                          })
                        }
                        placeholder="Your answer"
                        placeholderTextColor="#8AA0A4"
                        maxLength={140}
                        multiline
                        style={styles.caption}
                      />
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => patchDraft({ prompts: about.prompts.filter((_, at) => at !== index) })}
                      >
                        <Text style={styles.promptRemove}>Remove</Text>
                      </Pressable>
                    </View>
                  ))}
                  {about.prompts.length < 3 ? (
                    <Choice
                      label="Add a prompt"
                      selected={false}
                      onPress={() =>
                        patchDraft({
                          prompts: [
                            ...about.prompts,
                            {
                              id: `${Date.now()}`,
                              question:
                                promptQuestions.find((question) => !about.prompts.some((item) => item.question === question)) ??
                                promptQuestions[0],
                              answer: '',
                            },
                          ],
                        })
                      }
                    />
                  ) : null}
                </>
              ) : (me.prompts ?? []).length === 0 ? (
                <ReadLine value="Tap Edit to add a prompt." />
              ) : (
                (me.prompts ?? []).map((prompt) => (
                  <View key={prompt.id} style={styles.promptBlock}>
                    <Text style={styles.promptQuestion}>{prompt.question}</Text>
                    <Text style={styles.promptAnswer}>{prompt.answer}</Text>
                  </View>
                ))
              )}
            </Panel>
            <MeetTimes
              editing={about !== null}
              windows={about ? about.windows : dateWindows}
              onWindows={(windows) => patchDraft({ windows })}
            />
          </>
        ) : null}

        {tab === 'account' ? (
          <View style={styles.account}>
            <Panel>
              <ReadLine
                flush
                label="Signed in with"
                value={
                  loginMethod === 'email'
                    ? 'Email'
                    : loginMethod === 'google'
                      ? 'Google'
                      : loginMethod === 'apple'
                        ? 'Apple'
                        : loginMethod === 'meta'
                          ? 'Meta'
                          : loginMethod === 'x'
                            ? 'X'
                            : 'Not signed in'
                }
              />
              <Line
                label="Email"
                value={account.email}
                onChangeText={(email) => updateAccount({ email })}
                placeholder="you@email.com"
                keyboardType="email-address"
              />
              <Line
                label="Phone"
                value={account.phone}
                onChangeText={(phone) => updateAccount({ phone })}
                placeholder="Phone number"
                keyboardType="phone-pad"
              />
              {changingPassword ? (
                <>
                  {account.password.length > 0 ? (
                    <Line
                      label="Current password"
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      placeholder="Current password"
                      secure
                    />
                  ) : null}
                  <Line
                    label="New password"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="New password"
                    secure
                  />
                  <Line
                    label="Confirm new password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm new password"
                    secure
                  />
                  <View style={styles.passwordActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={savePassword}
                      style={({ pressed }) => [styles.addTime, styles.passwordSave, pressed && styles.pressed]}
                    >
                      <Text style={styles.addTimeLabel}>Save password</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        closePasswordForm();
                        setPasswordNote(null);
                      }}
                      style={({ pressed }) => [styles.passwordCancel, pressed && styles.pressed]}
                    >
                      <Text style={styles.passwordCancelLabel}>Cancel</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setChangingPassword(true);
                    setPasswordNote(null);
                  }}
                  style={({ pressed }) => [styles.passwordLink, pressed && styles.pressed]}
                >
                  <Text style={styles.passwordLinkLabel}>Change my password</Text>
                </Pressable>
              )}
              {passwordNote ? <Text style={styles.panelHint}>{passwordNote}</Text> : null}
            </Panel>
            <Panel title="Discovery">
              <Stepper
                label="Maximum distance"
                value={`${me.radiusMiles} ${me.radiusMiles === 1 ? 'mile' : 'miles'}`}
                onMinus={() => updateMe({ radiusMiles: Math.max(1, me.radiusMiles - (me.radiusMiles > 10 ? 5 : 1)) })}
                onPlus={() => updateMe({ radiusMiles: Math.min(50, me.radiusMiles + (me.radiusMiles >= 10 ? 5 : 1)) })}
              />
              <Stepper
                label="Youngest"
                value={me.meetAgeMin}
                onMinus={() => updateMe({ meetAgeMin: String(Math.max(18, Number(me.meetAgeMin) - 1)) })}
                onPlus={() => updateMe({ meetAgeMin: String(Math.min(Number(me.meetAgeMax), Number(me.meetAgeMin) + 1)) })}
              />
              <Stepper
                label="Oldest"
                value={me.meetAgeMax}
                onMinus={() => updateMe({ meetAgeMax: String(Math.max(Number(me.meetAgeMin), Number(me.meetAgeMax) - 1)) })}
                onPlus={() => updateMe({ meetAgeMax: String(Math.min(99, Number(me.meetAgeMax) + 1)) })}
              />
              <Text style={styles.lineLabel}>Show me</Text>
              <View style={styles.pills}>
                {genders.map((gender) => (
                  <Choice
                    key={gender}
                    label={genderPlural[gender]}
                    selected={me.showMe.includes(gender)}
                    onPress={() => toggleShowMe(gender)}
                  />
                ))}
              </View>
            </Panel>
            <Panel title="Notifications">
              <SettingSwitch
                label="New matches"
                on={account.notifyMatches}
                onChange={(notifyMatches) => updateAccount({ notifyMatches })}
              />
              <SettingSwitch
                label="Someone saw you"
                on={account.notifySawMe}
                onChange={(notifySawMe) => updateAccount({ notifySawMe })}
              />
              <SettingSwitch
                label="Plans"
                on={account.notifyPlans}
                onChange={(notifyPlans) => updateAccount({ notifyPlans })}
              />
            </Panel>
            <Panel title="Privacy">
              <SettingSwitch
                label="Pause my account"
                hint="You stay signed in. New people cannot find you."
                on={account.paused}
                onChange={(paused) => updateAccount({ paused })}
              />
              <SettingSwitch
                label="Show me in Spark"
                on={account.discoverable}
                onChange={(discoverable) => updateAccount({ discoverable })}
              />
              <SettingSwitch
                label="Hide me from my contacts"
                on={account.hideFromContacts}
                onChange={(hideFromContacts) => updateAccount({ hideFromContacts })}
              />
              <SettingSwitch
                label="Share my location"
                on={account.shareLocation}
                onChange={(shareLocation) => updateAccount({ shareLocation })}
              />
            </Panel>
            <Panel title="Connected">
              <Text style={styles.panelHint}>Meta and X do not ask for a password.</Text>
              <ConnectRow mark="contacts" label="Contacts" on={contactsOn} onPress={() => void networks.pressContacts()} />
              {contactsNote ? <Text style={styles.panelHint}>{contactsNote}</Text> : null}
              {networks.contactsDenied ? (
                <Pressable accessibilityRole="button" onPress={networks.openSettings}>
                  <Text style={styles.settingsLink}>Open Settings</Text>
                </Pressable>
              ) : null}
              <ConnectRow mark="meta" label="Meta" on={meta} onPress={() => void networks.press('meta')} />
              <ConnectRow mark="x" label="X" on={x} onPress={() => void networks.press('x')} />
              {networks.note ? <Text style={styles.panelHint}>{networks.note}</Text> : null}
            </Panel>
            <Panel title="Safety and support">
              <NavRow
                label="Blocked people"
                detail={social.blockedIds.length > 0 ? String(social.blockedIds.length) : undefined}
                onPress={() => router.push('/blocked')}
              />
              <NavRow label="Safety tips" onPress={() => router.push('/legal/safety' as Href)} />
              <NavRow label="Help" onPress={() => router.push('/legal/help' as Href)} />
              <NavRow label="Terms of Use" onPress={() => router.push('/legal/terms' as Href)} />
              <NavRow label="Privacy Policy" onPress={() => router.push('/legal/privacy' as Href)} />
            </Panel>
            <Pressable
              accessibilityRole="button"
              onPress={logOut}
              style={({ pressed }) => [styles.logOut, pressed && styles.pressed]}
            >
              <Text style={styles.logOutLabel}>Log out</Text>
            </Pressable>
            {confirmDelete ? (
              <View style={styles.deleteConfirm}>
                <Text style={styles.deleteCopy}>Delete your profile and sign out?</Text>
                <View style={styles.deleteRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setConfirmDelete(false)}
                    style={({ pressed }) => [styles.deleteCancel, pressed && styles.pressed]}
                  >
                    <Text style={styles.deleteCancelLabel}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={deleteAccount}
                    style={({ pressed }) => [styles.deleteNow, pressed && styles.pressed]}
                  >
                    <Text style={styles.deleteNowLabel}>Delete account</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmDelete(true)}
                style={({ pressed }) => [styles.deleteAsk, pressed && styles.pressed]}
              >
                <Text style={styles.deleteAskLabel}>Delete account</Text>
              </Pressable>
            )}
          </View>
        ) : null}

      </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function SettingSwitch({
  label,
  hint,
  on,
  onChange,
}: {
  label: string;
  hint?: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      onPress={() => onChange(!on)}
      style={styles.setting}
    >
      <View style={styles.settingCopy}>
        <Text style={styles.settingLabel}>{label}</Text>
        {hint ? <Text style={styles.settingHint}>{hint}</Text> : null}
      </View>
      <Switch
        value={on}
        onValueChange={onChange}
        pointerEvents="none"
        trackColor={{ false: colors.border, true: colors.coral }}
        thumbColor={colors.foam}
      />
    </Pressable>
  );
}

function ConnectRow({
  mark,
  label,
  on,
  onPress,
}: {
  mark: BrandName;
  label: string;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <View style={styles.connectRow}>
      <View style={styles.connectIdentity}>
        <BrandMark name={mark} />
        <Text style={styles.connectLabel}>{label}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.connect, on && styles.connectOn, pressed && styles.pressed]}
      >
        <Text style={[styles.connectText, on && styles.connectTextOn]}>{on ? 'Connected' : 'Connect'}</Text>
      </Pressable>
    </View>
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

function Stepper({
  label,
  value,
  onMinus,
  onPlus,
}: {
  label: string;
  value: string;
  onMinus: () => void;
  onPlus: () => void;
}) {
  return (
    <View style={styles.stepper}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepperControls}>
        <PressableScale accessibilityRole="button" accessibilityLabel={`Decrease ${label}`} onPress={onMinus} style={styles.stepButton}>
          <Text style={styles.stepGlyph}>−</Text>
        </PressableScale>
        <Text style={styles.stepValue}>{value}</Text>
        <PressableScale accessibilityRole="button" accessibilityLabel={`Increase ${label}`} onPress={onPlus} style={styles.stepButton}>
          <Text style={styles.stepGlyph}>+</Text>
        </PressableScale>
      </View>
    </View>
  );
}

function NavRow({ label, detail, onPress }: { label: string; detail?: string; onPress: () => void }) {
  return (
    <PressableScale accessibilityRole="button" scaleTo={0.99} onPress={onPress} style={styles.navRow}>
      <Text style={styles.navLabel}>{label}</Text>
      <View style={styles.navEnd}>
        {detail ? <Text style={styles.navDetail}>{detail}</Text> : null}
        <Icon name="chevron" size={18} color={colors.muted} />
      </View>
    </PressableScale>
  );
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
  secure,
  flush,
}: {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'number-pad' | 'email-address' | 'phone-pad';
  secure?: boolean;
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
        secureTextEntry={secure}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
        autoCorrect={keyboardType !== 'email-address'}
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
    paddingHorizontal: space.xl,
    paddingBottom: 40,
  },
  account: {
    marginTop: space.sm,
    gap: space.md,
  },
  setting: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  settingCopy: {
    flex: 1,
    minWidth: 0,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  settingHint: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
  connectRow: {
    marginTop: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  connectIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    flex: 1,
  },
  connectLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  connect: {
    minHeight: 44,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  connectText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  connectTextOn: {
    color: colors.foam,
  },
  logOut: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperLabel: {
    fontSize: 16,
    color: colors.ink,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepGlyph: {
    fontSize: 22,
    lineHeight: 24,
    color: colors.ink,
  },
  stepValue: {
    minWidth: 72,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  navRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  navLabel: {
    fontSize: 16,
    color: colors.ink,
  },
  navEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  navDetail: {
    fontSize: 15,
    color: colors.muted,
  },
  photoTools: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.sm,
  },
  photoTool: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoToolOff: {
    opacity: 0.35,
  },
  promptBlock: {
    marginTop: space.md,
  },
  promptQuestion: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  promptSwap: {
    marginTop: 2,
    fontSize: 12,
    color: colors.coral,
  },
  promptAnswer: {
    marginTop: space.xs,
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  promptRemove: {
    marginTop: 6,
    minHeight: 32,
    fontSize: 14,
    fontWeight: '700',
    color: colors.coral,
  },
  settingsLink: {
    minHeight: 44,
    paddingTop: 10,
    ...type.label,
    color: colors.coral,
  },
  logOutLabel: {
    color: colors.foam,
    fontSize: 16,
    fontWeight: '700',
  },
  deleteAsk: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteAskLabel: {
    color: colors.coral,
    fontSize: 16,
    fontWeight: '700',
  },
  deleteConfirm: {
    gap: space.md,
  },
  deleteCopy: {
    color: colors.mist,
    fontSize: 15,
    lineHeight: 21,
  },
  deleteRow: {
    flexDirection: 'row',
    gap: 10,
  },
  deleteCancel: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteCancelLabel: {
    color: colors.foam,
    ...type.label,
  },
  deleteNow: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteNowLabel: {
    color: colors.foam,
    ...type.label,
  },
  titleBar: {
    paddingHorizontal: space.xl,
    paddingTop: space.sm,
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
    gap: space.md,
  },
  title: {
    flex: 1,
    marginTop: space.xs,
    ...type.display,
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
    marginTop: space.sm,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  profile: {
    width: '100%',
    height: 420,
  },
  portraitFoot: {
    paddingHorizontal: space.lg,
    paddingTop: 14,
    paddingBottom: space.lg,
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
    marginTop: space.md,
    borderRadius: 24,
    padding: space.lg,
  },
  panelFill: {
    flex: 1,
  },
  panelTitle: {
    marginBottom: space.xs,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  panelHint: {
    marginTop: space.xs,
    marginBottom: space.md,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  pair: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.lg,
  },
  sideBySide: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: space.md,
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
    gap: space.sm,
  },
  line: {
    marginTop: space.md,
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
    marginTop: space.md,
    marginBottom: space.xs,
  },
  photoImage: {
    width: '100%',
    height: 220,
    borderRadius: radius.md,
  },
  caption: {
    marginTop: space.sm,
    backgroundColor: colors.foam,
    color: colors.ink,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: space.md,
    fontSize: 16,
  },
  note: {
    marginTop: space.sm,
    marginBottom: space.sm,
    fontSize: 15,
    lineHeight: 21,
    color: colors.mist,
  },
  field: {
    marginTop: space.lg,
  },
  label: {
    marginBottom: space.sm,
    marginTop: space.sm,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.foam,
  },
  hint: {
    marginTop: space.sm,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mist,
  },
  input: {
    backgroundColor: colors.card,
    color: colors.ink,
    borderRadius: 16,
    paddingHorizontal: space.lg,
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
    gap: space.sm,
  },
  passwordLink: {
    alignSelf: 'flex-start',
    marginTop: space.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  passwordLinkLabel: {
    color: colors.coral,
    fontSize: 16,
    fontWeight: '700',
  },
  passwordActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    marginTop: space.xs,
  },
  passwordSave: {
    marginTop: space.md,
  },
  passwordCancel: {
    marginTop: space.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  passwordCancelLabel: {
    color: colors.muted,
    ...type.label,
  },
  addTime: {
    marginTop: space.lg,
    alignSelf: 'flex-start',
    backgroundColor: colors.coral,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  addTimeLabel: {
    color: colors.foam,
    ...type.label,
  },
  clock: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.sm,
    marginTop: space.md,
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
    paddingHorizontal: space.sm,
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
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  windowLabel: {
    flex: 1,
    fontSize: 16,
    color: colors.ink,
  },
  remove: {
    color: colors.coral,
    ...type.label,
  },
  check: {
    marginTop: 22,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.mist,
    padding: space.lg,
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
