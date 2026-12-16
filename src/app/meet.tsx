import { useState } from 'react';
import { router } from 'expo-router';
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
import { GenderPicker } from '@/components/GenderPicker';
import { Glass } from '@/components/Glass';
import { Screen } from '@/components/Screen';
import { Choice } from '@/components/ui';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

const datingGoals = ['A relationship', 'Something casual', 'New friends', 'Not sure yet'];

export default function MeetScreen() {
  const { me, updateMe } = useSea();
  const [adding, setAdding] = useState(false);
  const [picking, setPicking] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const aboutReady =
    me.age.trim().length > 0 &&
    me.education.trim().length > 0 &&
    me.work.trim().length > 0 &&
    me.hobby.trim().length > 0 &&
    me.datingGoal.trim().length > 0;
  const ready = me.photo != null && aboutReady && me.showMe.length > 0 && me.gender != null;
  const blocked = !me.photo
    ? 'Add a profile picture'
    : !aboutReady
      ? 'Fill in About'
      : me.showMe.length === 0
        ? 'Pick who you want to meet'
        : me.gender == null
          ? 'Say who you are'
          : 'Continue';

  async function pickProfile() {
    if (picking) {
      return;
    }
    setPicking(true);
    setNote(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setNote('Photo access was not allowed.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled) {
        updateMe({
          photo: result.assets[0].uri,
          selfieAt: new Date().toISOString(),
          faceChecked: true,
        });
      }
    } finally {
      setPicking(false);
    }
  }

  async function addPhoto() {
    if (adding) {
      return;
    }
    setAdding(true);
    setNote(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setNote('Photo access was not allowed.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!result.canceled) {
        updateMe({
          photos: [...me.photos, { id: `${Date.now()}`, source: result.assets[0].uri, caption: '' }],
        });
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.page}
          contentInsetAdjustmentBehavior="never"
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Set up your profile</Text>
          <Text style={styles.lead}>Add your photos, fill in About, then say who you want to meet.</Text>

          <Glass style={styles.card}>
            <Text style={styles.cardTitle}>Photos</Text>
            <Text style={styles.hint}>Add a profile picture, then any other photos with a short description.</Text>
            {me.photo ? <Image source={photoSource(me.photo)} style={styles.profile} /> : null}
            <Choice
              label={picking ? 'Opening photos' : me.photo ? 'Change profile picture' : 'Add profile picture'}
              selected={false}
              onPress={() => void pickProfile()}
            />
            {me.photos.map((photo) => (
              <View key={photo.id} style={styles.extra}>
                <Image source={photoSource(photo.source)} style={styles.extraPhoto} />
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
                  style={styles.input}
                />
              </View>
            ))}
            <Choice
              label={adding ? 'Adding' : 'Add a photo'}
              selected={false}
              onPress={() => void addPhoto()}
            />
            {note ? <Text style={styles.note}>{note}</Text> : null}
          </Glass>

          <Glass style={styles.card}>
            <Text style={styles.cardTitle}>About</Text>
            <Field
              label="My age"
              value={me.age}
              placeholder="18+"
              keyboardType="number-pad"
              onChangeText={(age) => updateMe({ age: digits(age) })}
            />
            <Text style={styles.fieldLabel}>Ages I want to meet</Text>
            <View style={styles.ageRange}>
              <TextInput
                value={me.meetAgeMin}
                onChangeText={(meetAgeMin) => updateMe({ meetAgeMin: digits(meetAgeMin) })}
                placeholder="18"
                placeholderTextColor="#8AA0A4"
                keyboardType="number-pad"
                style={[styles.input, styles.ageInput]}
              />
              <Text style={styles.ageTo}>to</Text>
              <TextInput
                value={me.meetAgeMax}
                onChangeText={(meetAgeMax) => updateMe({ meetAgeMax: digits(meetAgeMax) })}
                placeholder="45"
                placeholderTextColor="#8AA0A4"
                keyboardType="number-pad"
                style={[styles.input, styles.ageInput]}
              />
            </View>
            <Field
              label="School"
              value={me.education}
              placeholder="Where you studied"
              onChangeText={(education) => updateMe({ education })}
            />
            <Field
              label="Degree"
              value={me.degree}
              placeholder="B.A. Studio Art"
              onChangeText={(degree) => updateMe({ degree })}
            />
            <Field
              label="Workplace"
              value={me.work}
              placeholder="Where you work"
              onChangeText={(work) => updateMe({ work })}
            />
            <Field
              label="Job title"
              value={me.jobTitle}
              placeholder="Your title"
              onChangeText={(jobTitle) => updateMe({ jobTitle })}
            />
            <Field
              label="Hobby"
              value={me.hobby}
              placeholder="coffee, walking, live music"
              onChangeText={(hobby) => updateMe({ hobby })}
            />
            <Text style={styles.fieldLabel}>Dating goal</Text>
            <View style={styles.goals}>
              {datingGoals.map((goal) => (
                <Choice
                  key={goal}
                  label={goal}
                  selected={me.datingGoal === goal}
                  onPress={() => updateMe({ datingGoal: me.datingGoal === goal ? '' : goal })}
                />
              ))}
            </View>
          </Glass>

          <Glass style={styles.card}>
            <GenderPicker surface="card" />
          </Glass>

          <Pressable
            accessibilityRole="button"
            disabled={!ready}
            onPress={() => router.replace('/(tabs)')}
            style={({ pressed }) => [styles.button, !ready && styles.disabled, pressed && ready && styles.pressed]}
          >
            <Text style={styles.buttonLabel}>{blocked}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'number-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8AA0A4"
        keyboardType={keyboardType}
        style={styles.input}
      />
    </View>
  );
}

function digits(value: string) {
  return value.replace(/[^0-9]/g, '').slice(0, 2);
}

function photoSource(photo: string | ImageSourcePropType): ImageSourcePropType {
  return typeof photo === 'string' ? { uri: photo } : photo;
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  page: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    color: colors.foam,
  },
  lead: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 16,
    lineHeight: 23,
    color: colors.mist,
  },
  card: {
    marginTop: 14,
    borderRadius: 24,
    padding: 16,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  hint: {
    marginTop: 6,
    marginBottom: 12,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  profile: {
    width: '100%',
    height: 280,
    borderRadius: 20,
    marginBottom: 12,
  },
  extra: {
    marginTop: 14,
  },
  extraPhoto: {
    width: '100%',
    height: 180,
    borderRadius: 18,
  },
  field: {
    marginTop: 12,
  },
  fieldLabel: {
    marginTop: 12,
    marginBottom: 6,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  input: {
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
  ageInput: {
    width: 72,
    textAlign: 'center',
  },
  ageTo: {
    fontSize: 16,
    color: colors.muted,
  },
  goals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  note: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: colors.coral,
  },
  button: {
    marginTop: 22,
    backgroundColor: colors.coral,
    borderRadius: 28,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.86,
  },
  buttonLabel: {
    color: colors.foam,
    fontSize: 17,
    fontWeight: '700',
  },
});
