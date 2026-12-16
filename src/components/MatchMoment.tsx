import { useEffect } from 'react';
import { router, type Href } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ZoomIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/Motion';
import { photoSource } from '@/logic/photo';
import { useSea } from '@/state/sea';
import { colors, radius, space, type } from '@/theme';

const hearts = [-96, -58, -22, 14, 52, 90, -76, 70];

function Heart({ offset, index }: { offset: number; index: number }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withDelay(260 + index * 70, withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) })));
  }, [index, progress]);

  const animated = useAnimatedStyle(() => ({
    opacity: 1 - progress.get(),
    transform: [
      { translateX: offset * (0.6 + progress.get() * 0.8) },
      { translateY: -progress.get() * 190 },
      { scale: 0.6 + progress.get() * 0.7 },
    ],
  }));

  return (
    <Animated.View pointerEvents="none" style={[styles.heart, animated]}>
      <Icon name="heart" size={22} color={colors.coral} filled />
    </Animated.View>
  );
}

export function MatchMoment() {
  const { matchWith, dismissMatch, me } = useSea();
  const reduced = useReducedMotion();

  if (!matchWith) {
    return null;
  }
  const first = matchWith.name.split(' ')[0];

  return (
    <Animated.View
      accessibilityViewIsModal
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(160)}
      style={styles.scrim}
    >
      <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.stage}>
        <Glass scheme="dark" tint={colors.deep} style={styles.card}>
          <Text style={styles.kicker}>It is a match</Text>
          <View style={styles.faces}>
            {me.photo ? <Image source={photoSource(me.photo)} style={[styles.face, styles.faceLeft]} /> : null}
            <Image source={matchWith.photo} style={[styles.face, styles.faceRight]} />
            <View style={styles.burst} pointerEvents="none">
              {reduced ? null : hearts.map((offset, index) => <Heart key={offset} offset={offset} index={index} />)}
            </View>
          </View>
          <Text style={styles.title}>You and {first}</Text>
          <Text style={styles.copy}>You both like each other. Say hello, or plan a time in Date.</Text>
          <PressableScale
            accessibilityRole="button"
            onPress={() => {
              const id = matchWith.id;
              dismissMatch();
              router.push(`/chat/${id}` as Href);
            }}
            style={styles.primary}
          >
            <Text style={styles.primaryLabel}>Send a message</Text>
          </PressableScale>
          <PressableScale accessibilityRole="button" onPress={dismissMatch} style={styles.secondary}>
            <Text style={styles.secondaryLabel}>Keep browsing</Text>
          </PressableScale>
        </Glass>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 20,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    backgroundColor: colors.scrim,
  },
  stage: {
    width: '100%',
    maxWidth: 380,
  },
  card: {
    alignItems: 'center',
    padding: space.xl,
    borderRadius: radius.xl,
  },
  kicker: {
    ...type.kicker,
    color: colors.coral,
  },
  faces: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: space.xl,
  },
  face: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3,
    borderColor: colors.deep,
  },
  faceLeft: {
    marginRight: -18,
  },
  faceRight: {
    marginLeft: -18,
  },
  burst: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  heart: {
    position: 'absolute',
  },
  title: {
    ...type.display,
    fontSize: 28,
    color: colors.foam,
    textAlign: 'center',
  },
  copy: {
    ...type.body,
    marginTop: space.sm,
    marginBottom: space.xl,
    color: colors.mist,
    textAlign: 'center',
  },
  primary: {
    alignSelf: 'stretch',
    minHeight: 54,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coral,
  },
  primaryLabel: {
    ...type.heading,
    fontSize: 17,
    color: colors.foam,
  },
  secondary: {
    alignSelf: 'stretch',
    minHeight: 48,
    marginTop: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLabel: {
    ...type.label,
    color: colors.mist,
  },
});
