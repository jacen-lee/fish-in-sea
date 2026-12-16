import { StyleSheet, Text, View } from 'react-native';
import { Choice } from '@/components/ui';
import { genderPlural, genders, type Gender } from '@/data/profiles';
import { useSea } from '@/state/sea';
import { colors, space } from '@/theme';

export function GenderPicker({
  surface = 'sea',
  gender,
  showMe,
  onGender,
  onShowMe,
}: {
  surface?: 'sea' | 'card';
  gender?: Gender | null;
  showMe?: Gender[];
  onGender?: (gender: Gender) => void;
  onShowMe?: (gender: Gender) => void;
}) {
  const { me, updateMe, toggleShowMe } = useSea();
  const onCard = surface === 'card';
  const currentGender = gender !== undefined ? gender : me.gender;
  const currentShow = showMe ?? me.showMe;

  return (
    <View>
      <Text style={[styles.label, onCard && styles.onCard]}>I want to meet</Text>
      <View style={styles.row}>
        {genders.map((gender) => (
          <Choice
            key={gender}
            label={genderPlural[gender]}
            tone={onCard ? 'card' : 'sea'}
            selected={currentShow.includes(gender)}
            onPress={() => (onShowMe ? onShowMe(gender) : toggleShowMe(gender))}
          />
        ))}
      </View>
      <Text style={[styles.label, styles.second, onCard && styles.onCard]}>I am</Text>
      <View style={styles.row}>
        {genders.map((gender) => (
          <Choice
            key={gender}
            label={gender}
            tone={onCard ? 'card' : 'sea'}
            selected={currentGender === gender}
            onPress={() => (onGender ? onGender(gender) : updateMe({ gender }))}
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
  onCard: {
    color: colors.muted,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  hint: {
    marginTop: space.sm,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mist,
  },
});
