import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { Glass } from '@/components/Glass';
import { Icon, type IconName } from '@/components/Icon';
import { PressableScale } from '@/components/Motion';
import { Screen } from '@/components/Screen';
import { useSea } from '@/state/sea';
import { colors, radius, space, type } from '@/theme';

const pages: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'heart',
    title: 'Name your crushes',
    body: 'Add people you already like. A crush stays private until they mark you too.',
  },
  {
    icon: 'spark',
    title: 'Meet who you have missed',
    body: 'Spark shows people nearby who share your taste. Street Crush lets you log someone you saw today.',
  },
  {
    icon: 'shield',
    title: 'Stay safe',
    body: 'Meet in a public place and tell a friend. Block or report anyone from their profile. Your exact location is never shown.',
  },
];

export default function IntroScreen() {
  const { finishIntro } = useSea();
  const [step, setStep] = useState(0);
  const last = step === pages.length - 1;
  const page = pages[step];

  function done() {
    finishIntro();
    router.replace('/connect?next=meet');
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.top}>
        <PressableScale accessibilityRole="button" onPress={done} hitSlop={12} style={styles.skip}>
          <Text style={styles.skipLabel}>Skip</Text>
        </PressableScale>
      </View>
      <View style={styles.body}>
        <Animated.View
          key={step}
          entering={FadeInRight.duration(280)}
          exiting={FadeOutLeft.duration(160)}
          style={styles.page}
        >
          <Glass scheme="dark" tint={colors.deep} style={styles.badge}>
            <Icon name={page.icon} size={44} color={colors.coral} />
          </Glass>
          <Text style={styles.title}>{page.title}</Text>
          <Text style={styles.copy}>{page.body}</Text>
        </Animated.View>
      </View>
      <View style={styles.dots}>
        {pages.map((item, index) => (
          <View key={item.title} style={[styles.dot, index === step && styles.dotOn]} />
        ))}
      </View>
      <View style={styles.foot}>
        <Text style={styles.practice}>Fish in Sea is a practice app. People and messages are samples on this phone.</Text>
        <PressableScale
          accessibilityRole="button"
          onPress={() => (last ? done() : setStep((current) => current + 1))}
          style={styles.next}
        >
          <Text style={styles.nextLabel}>{last ? 'Get started' : 'Next'}</Text>
        </PressableScale>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    alignItems: 'flex-end',
    paddingHorizontal: space.xl,
    paddingTop: space.sm,
  },
  skip: {
    minHeight: 44,
    justifyContent: 'center',
  },
  skipLabel: {
    ...type.label,
    color: colors.mist,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: space.xxl,
  },
  page: {
    alignItems: 'flex-start',
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...type.display,
    marginTop: space.xxl,
    fontSize: 36,
    lineHeight: 41,
    color: colors.foam,
  },
  copy: {
    ...type.body,
    marginTop: space.md,
    fontSize: 18,
    lineHeight: 26,
    color: colors.mist,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.sm,
    paddingVertical: space.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.hairline,
  },
  dotOn: {
    width: 24,
    backgroundColor: colors.coral,
  },
  foot: {
    paddingHorizontal: space.xl,
    paddingBottom: space.sm,
  },
  practice: {
    ...type.caption,
    marginBottom: space.md,
    textAlign: 'center',
    color: colors.mist,
  },
  next: {
    minHeight: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coral,
  },
  nextLabel: {
    ...type.heading,
    fontSize: 17,
    color: colors.foam,
  },
});
