import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { GenderPicker } from '@/components/GenderPicker';
import { Screen } from '@/components/Screen';
import { Choice } from '@/components/ui';
import { timeSlots } from '@/data/profiles';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function YouScreen() {
  const { me, updateMe, toggleTime } = useSea();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{me.name.trim() || 'About Me'}</Text>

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
        <Field
          label="Your type"
          value={me.type}
          placeholder="Public figures you are drawn to"
          multiline
          onChangeText={(type) => updateMe({ type })}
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

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/check')}
          style={({ pressed }) => [styles.check, pressed && styles.pressed]}
        >
          <Text style={styles.checkTitle}>{me.faceChecked ? 'Face check done' : 'Face check'}</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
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
