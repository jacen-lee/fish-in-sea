import { useEffect, useState, type ReactNode } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Glass } from '@/components/Glass';
import { PressableScale, Reveal } from '@/components/Motion';
import { SafetyMenu } from '@/components/SafetyMenu';
import { personPrompts } from '@/data/prompts';
import { Screen } from '@/components/Screen';
import { BackBar, BackHeader, Choice } from '@/components/ui';
import { profiles, selfieAt } from '@/data/profiles';
import { formatDistance, milesBetween } from '@/logic/meet';
import { formatWhen } from '@/logic/time';
import { useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function PersonScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { crushIds, toggleCrush, me, plans } = useSea();
  const person = profiles.find((item) => item.id === id);

  if (!person) {
    return (
      <Screen edges={['top', 'bottom']}>
        <BackBar />
        <View style={styles.page}>
          <BackHeader title="Spark" />
          <Text style={styles.empty}>No one yet.</Text>
        </View>
      </Screen>
    );
  }

  const matched = crushIds.includes(person.id);
  const inDate = plans.some((plan) => plan.person.id === person.id && plan.reason !== 'alike');
  const prompts = personPrompts[person.id] ?? [];

  return (
    <Screen edges={['top', 'bottom']}>
      <BackBar right={<SafetyMenu person={person} canUnmatch={inDate || matched} />} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.page} contentInsetAdjustmentBehavior="never">
        <BackHeader title={person.name} />
        <Image source={person.photo} style={styles.photo} />
        {selfieAt[person.id] ? <Text style={styles.when}>{formatWhen(selfieAt[person.id])}</Text> : null}
        <Text style={styles.age}>
          {person.age} · {person.gender} ·{' '}
          {formatDistance(milesBetween(me, person))}
        </Text>
        {person.photos.length > 0 ? (
          <>
            <Text style={styles.section}>Photos</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.film}
            >
              {person.photos.map((photo) => (
                <View key={photo.caption} style={styles.frame}>
                  <Image source={photo.source} style={styles.galleryPhoto} />
                  {photo.caption ? <Text style={styles.caption}>{photo.caption}</Text> : null}
                </View>
              ))}
            </ScrollView>
          </>
        ) : null}
        <View style={styles.sideBySide}>
          <View style={styles.half}>
            <Panel fill title="Education">
              <Line label="School" value={person.education} />
              <Line label="Degree" value={person.degree} />
            </Panel>
          </View>
          <View style={styles.half}>
            <Panel fill title="Work">
              <Line label="Workplace" value={person.work} />
              <Line label="Job title" value={person.jobTitle} />
            </Panel>
          </View>
        </View>
        {prompts.map((prompt, index) => (
          <Reveal key={prompt.id} index={index}>
            <Panel title={prompt.question}>
              <Text style={styles.promptAnswer}>{prompt.answer}</Text>
            </Panel>
          </Reveal>
        ))}
        <Panel title="Hobby">
          <Line value={person.hobby} />
        </Panel>
        <Panel title="Dating goal">
          <Line value={person.datingGoal} />
        </Panel>
      </ScrollView>
      <View style={styles.dock}>
        {!matched && selfieAt[person.id] ? <MatchCountdown start={selfieAt[person.id]} /> : null}
        {inDate ? (
          <PressableScale
            accessibilityRole="button"
            onPress={() => router.push(`/chat/${person.id}` as Href)}
            style={styles.message}
          >
            <Text style={styles.messageLabel}>Message {person.name.split(' ')[0]}</Text>
          </PressableScale>
        ) : null}
        <Choice
          fill
          label={matched ? 'Remove match' : 'Match'}
          selected={matched}
          tone="sea"
          onPress={() => toggleCrush(person.id, 'open')}
        />
      </View>
    </Screen>
  );
}

const week = 7 * 24 * 60 * 60 * 1000;

function MatchCountdown({ start }: { start: string }) {
  const end = Date.parse(start) + week;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const left = end - now;
  if (left <= 0) {
    return null;
  }

  return <Text style={styles.countdown}>{formatLeft(left)} left</Text>;
}

function formatLeft(ms: number) {
  const total = Math.floor(ms / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const clock = [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
  return days > 0 ? `${days}d ${clock}` : clock;
}

function Panel({ title, children, fill }: { title: string; children: ReactNode; fill?: boolean }) {
  return (
    <Glass style={[styles.panel, fill && styles.panelFill]}>
      <Text style={styles.panelTitle}>{title}</Text>
      {children}
    </Glass>
  );
}

function Line({ label, value }: { label?: string; value: string }) {
  return (
    <View style={styles.line}>
      {label ? <Text style={styles.lineLabel}>{label}</Text> : null}
      <Text style={styles.lineValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  page: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  dock: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
  countdown: {
    marginBottom: 8,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    color: colors.mist,
  },
  photo: {
    width: '100%',
    height: 440,
    borderRadius: 28,
  },
  when: {
    marginTop: 10,
    fontSize: 15,
    color: colors.mist,
  },
  section: {
    marginTop: 22,
    marginBottom: 12,
    fontSize: 20,
    fontWeight: '700',
    color: colors.foam,
  },
  film: {
    gap: 12,
    paddingRight: 4,
  },
  frame: {
    width: 220,
  },
  galleryPhoto: {
    width: 220,
    height: 280,
    borderRadius: 22,
  },
  caption: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 20,
    color: colors.foam,
  },
  age: {
    marginTop: 14,
    marginBottom: 4,
    fontSize: 17,
    color: colors.mist,
  },
  sideBySide: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  half: {
    flex: 1,
    minWidth: 0,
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
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  line: {
    marginTop: 12,
  },
  lineLabel: {
    marginBottom: 4,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  lineValue: {
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  promptAnswer: {
    marginTop: 8,
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '600',
    color: colors.ink,
  },
  message: {
    minHeight: 48,
    marginBottom: 8,
    borderRadius: 24,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageLabel: {
    color: colors.foam,
    fontSize: 16,
    fontWeight: '700',
  },
  empty: {
    marginTop: 12,
    fontSize: 16,
    color: colors.foam,
  },
});
