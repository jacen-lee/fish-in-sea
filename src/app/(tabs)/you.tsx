import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ImageSourcePropType } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { GenderPicker } from '@/components/GenderPicker';
import { Screen } from '@/components/Screen';
import { Subtabs } from '@/components/Subtabs';
import { Choice } from '@/components/ui';
import { timeSlots } from '@/data/profiles';
import { formatWhen } from '@/logic/time';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function YouScreen() {
  const { me, updateMe, toggleTime } = useSea();
  const [tab, setTab] = useState<'selfie' | 'photos' | 'about'>('selfie');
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
        updateMe({ photos: [...me.photos, result.assets[0].uri] });
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{me.name.trim() || 'About Me'}</Text>
        <Subtabs
          tabs={[
            { id: 'selfie', label: 'Selfie' },
            { id: 'photos', label: 'Photos' },
            { id: 'about', label: 'About' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'selfie' ? (
          <>
        {me.photo ? <Image source={photoSource(me.photo)} style={styles.profile} /> : null}
        {me.selfieAt ? <Text style={styles.when}>{formatWhen(me.selfieAt)}</Text> : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => void takeSelfie()}
          style={({ pressed }) => [styles.retake, pressed && styles.pressed]}
        >
          <Text style={styles.retakeLabel}>{taking ? 'Opening camera' : me.photo ? 'Retake selfie' : 'Take a selfie'}</Text>
        </Pressable>
        {cameraNote ? <Text style={styles.when}>{cameraNote}</Text> : null}
          </>
        ) : null}

        {tab === 'photos' ? (
          <>
        <Text style={styles.label}>Photos</Text>
        <View style={styles.photos}>
          {me.photos.map((photo) => (
            <Image key={photoKey(photo)} source={photoSource(photo)} style={styles.extra} />
          ))}
        </View>
        <Choice label={adding ? 'Adding' : 'Add a photo'} selected={false} tone="sea" onPress={() => void addPhoto()} />
          </>
        ) : null}

        {tab === 'about' ? (
          <>
        <View style={styles.field}>
          <GenderPicker />
        </View>
        <Field label="Name" value={me.name} placeholder="What people call you" onChangeText={(name) => updateMe({ name })} />
        <Field
          label="Age"
          value={me.age}
          placeholder="18+"
          keyboardType="number-pad"
          onChangeText={(age) => updateMe({ age: age.replace(/[^0-9]/g, '').slice(0, 2) })}
        />
        <Field
          label="Things you like"
          value={me.interests}
          placeholder="coffee, walking, live music"
          onChangeText={(interests) => updateMe({ interests })}
        />
        <Field label="What you're good at" value={me.goodAt} placeholder="The skill people ask you for" onChangeText={(goodAt) => updateMe({ goodAt })} />
        <Field label="Your taste" value={me.taste} placeholder="What you choose when you can choose" onChangeText={(taste) => updateMe({ taste })} />
        <Field label="How you treat people" value={me.character} placeholder="The part that does not show in a photo" onChangeText={(character) => updateMe({ character })} />

        <Text style={styles.label}>Times you can meet</Text>
        <View style={styles.times}>
          {timeSlots.map((slot) => (
            <Choice
              key={slot}
              label={slot}
              tone="sea"
              selected={me.availability.includes(slot)}
              onPress={() => toggleTime(slot)}
            />
          ))}
        </View>
          </>
        ) : null}

      </ScrollView>
    </Screen>
  );
}

function photoSource(photo: string | ImageSourcePropType): ImageSourcePropType {
  return typeof photo === 'string' ? { uri: photo } : photo;
}

function photoKey(photo: string | ImageSourcePropType) {
  return typeof photo === 'string' ? photo : String(photo);
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'number-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8AA0A4"
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.input, multiline && styles.inputTall]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },
  kicker: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  title: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  profile: {
    width: '100%',
    height: 420,
    borderRadius: 28,
    marginTop: 16,
  },
  when: {
    marginTop: 8,
    fontSize: 15,
    color: colors.mist,
  },
  retake: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  retakeLabel: {
    color: colors.coral,
    fontSize: 16,
    fontWeight: '700',
  },
  photos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  extra: {
    width: 108,
    height: 144,
    borderRadius: 18,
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
