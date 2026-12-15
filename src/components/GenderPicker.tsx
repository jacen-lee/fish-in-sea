import { StyleSheet, Text, View } from 'react-native';
import { Choice } from '@/components/ui';
import { genderPlural, genders } from '@/data/profiles';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export function GenderPicker() {
  const { me, updateMe, toggleShowMe } = useSea();

  return (
    <View>
      <Text style={styles.label}>I want to meet</Text>
      <View style={styles.row}>
        {genders.map((gender) => (
          <Choice
            key={gender}
            label={genderPlural[gender]}
            tone="sea"
            selected={me.showMe.includes(gender)}
            onPress={() => toggleShowMe(gender)}
          />
        ))}
      </View>
      <Text style={[styles.label, styles.second]}>I am</Text>
      <View style={styles.row}>
        {genders.map((gender) => (
          <Choice
            key={gender}
            label={gender}
            tone="sea"
            selected={me.gender === gender}
            onPress={() => updateMe({ gender: me.gender === gender ? null : gender })}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 10,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.foam,
  },
  second: {
    marginTop: 24,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hint: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mist,
  },
});
