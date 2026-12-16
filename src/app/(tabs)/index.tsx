import { useEffect, useState } from 'react';
import { Image, PanResponder, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { AlertsBell } from '@/components/AlertsBell';
import { Glass } from '@/components/Glass';
import { PressableScale, Reveal } from '@/components/Motion';
import { CardSkeletons, EmptyState } from '@/components/States';
import { select } from '@/logic/haptics';
import { Screen } from '@/components/Screen';
import { formatDistance, milesBetween } from '@/logic/meet';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

const radiusMin = 1;
const radiusMax = 50;

export default function HomeScreen() {
  const { me, updateMe, people, crushIds, crushMatch, account } = useSea();
  const [loading, setLoading] = useState(true);
  const here = { latitude: me.latitude, longitude: me.longitude };
  const shown = people
    .filter((person) => {
      const mutualCrush = crushIds.includes(person.id) && person.crushesYou;
      return !person.noticedYou && !mutualCrush && !crushIds.includes(person.id);
    })
    .filter((person) => crushMatch(person).length > 0)
    .filter((person) => milesBetween(here, person) <= me.radiusMiles)
    .sort((a, b) => milesBetween(here, a) - milesBetween(here, b));
  const off = account.paused || !account.discoverable || !account.shareLocation;
  const miles = me.radiusMiles === 1 ? '1 mile' : `${me.radiusMiles} miles`;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Screen corner={<AlertsBell />}>
      <ScrollView contentContainerStyle={styles.page} contentInsetAdjustmentBehavior="never">
        <Text style={styles.title}>Spark</Text>
        <Text style={styles.lead}>People who could be your crush</Text>
        <Text style={styles.radiusLabel}>Within {miles}</Text>
        <RadiusSlide
          miles={me.radiusMiles}
          onChange={(radiusMiles) => {
            if (radiusMiles !== me.radiusMiles) {
              select();
              updateMe({ radiusMiles });
            }
          }}
        />
        {loading && !off ? (
          <CardSkeletons />
        ) : off ? (
          <EmptyState
            icon="lock"
            title={account.paused ? 'Your account is paused' : !account.discoverable ? 'Spark is off' : 'Location is off'}
            body="Turn it back on in Account to see people nearby."
            action="Open Account"
            onAction={() => router.push('/(tabs)/you')}
          />
        ) : shown.length === 0 ? (
          me.showMe.length === 0 ? (
            <EmptyState
              icon="user"
              title="Choose who to meet"
              body="Pick Women or Men on My Profile to start."
              action="Open My Profile"
              onAction={() => router.push('/(tabs)/you')}
            />
          ) : (
            <EmptyState icon="pin" title={`No one within ${miles}`} body="Slide the distance wider to see more people." />
          )
        ) : (
          shown.map((person, index) => (
            <Reveal key={person.id} index={index}>
              <PressableScale
                accessibilityRole="button"
                scaleTo={0.98}
                onPress={() => router.push(`/person/${person.id}` as Href)}
              >
                <Glass style={styles.card}>
                  <Image source={person.photo} style={styles.photo} />
                  <View style={styles.copy}>
                    <Text style={styles.name}>
                      {person.name}, {person.age}
                    </Text>
                    <Text style={styles.place}>{formatDistance(milesBetween(here, person))}</Text>
                  </View>
                </Glass>
              </PressableScale>
            </Reveal>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

function createSlide() {
  let width = 0;
  let drag = { local: 0, page: 0 };
  let change: (miles: number) => void = () => {};

  function setFromLocal(localX: number) {
    if (width <= 0) {
      return;
    }
    const ratio = Math.min(1, Math.max(0, localX / width));
    change(Math.round(radiusMin + ratio * (radiusMax - radiusMin)));
  }

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (event) => {
      drag = { local: event.nativeEvent.locationX, page: event.nativeEvent.pageX };
      setFromLocal(event.nativeEvent.locationX);
    },
    onPanResponderMove: (event) => {
      setFromLocal(drag.local + (event.nativeEvent.pageX - drag.page));
    },
  });

  return {
    pan,
    setWidth: (next: number) => {
      width = next;
    },
    setOnChange: (next: (miles: number) => void) => {
      change = next;
    },
  };
}

function RadiusSlide({ miles, onChange }: { miles: number; onChange: (miles: number) => void }) {
  const [slide] = useState(createSlide);
  const pan = slide.pan;

  useEffect(() => {
    slide.setOnChange(onChange);
  });

  const ratio = (Math.min(radiusMax, Math.max(radiusMin, miles)) - radiusMin) / (radiusMax - radiusMin);

  return (
    <View style={styles.slideBlock}>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel="Radius"
        accessibilityValue={{ min: radiusMin, max: radiusMax, now: miles, text: `${miles} miles` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'increment') {
            onChange(Math.min(radiusMax, miles + 1));
          }
          if (event.nativeEvent.actionName === 'decrement') {
            onChange(Math.max(radiusMin, miles - 1));
          }
        }}
        onLayout={(event) => {
          slide.setWidth(event.nativeEvent.layout.width);
        }}
        style={styles.slide}
        {...pan.panHandlers}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
        </View>
        <View style={[styles.thumb, { left: `${ratio * 100}%` }]} />
      </View>
      <View style={styles.slideEnds}>
        <Text style={styles.slideEnd}>1 mile</Text>
        <Text style={styles.slideEnd}>50 miles</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
  },
  title: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: '700',
    color: colors.foam,
  },
  lead: {
    marginTop: 6,
    marginBottom: 14,
    fontSize: 16,
    lineHeight: 22,
    color: colors.mist,
  },
  radiusLabel: {
    marginBottom: 8,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.mist,
  },
  slideBlock: {
    marginBottom: 16,
  },
  slide: {
    height: 44,
    justifyContent: 'center',
  },
  track: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(143, 176, 182, 0.35)',
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.coral,
  },
  thumb: {
    position: 'absolute',
    top: 8,
    width: 28,
    height: 28,
    marginLeft: -14,
    borderRadius: 14,
    backgroundColor: colors.foam,
    borderWidth: 3,
    borderColor: colors.coral,
  },
  slideEnds: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  slideEnd: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.mist,
  },
  card: {
    borderRadius: 24,
    marginBottom: 16,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: 320,
  },
  copy: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  place: {
    marginTop: 4,
    fontSize: 15,
    color: colors.muted,
  },
});
