import { useEffect, useRef, useState } from 'react';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { FlatList, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/Motion';
import { SafetyMenu } from '@/components/SafetyMenu';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { BackBar } from '@/components/ui';
import { profiles } from '@/data/profiles';
import { tap } from '@/logic/haptics';
import { formatWhen } from '@/logic/time';
import { useSea } from '@/state/sea';
import type { Message } from '@/state/useSocial';
import { colors, radius, space, type } from '@/theme';

export default function ChatScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { social, plans } = useSea();
  const { openThread, sendMessage } = social;
  const person = profiles.find((item) => item.id === id);
  const [draft, setDraft] = useState('');
  const list = useRef<FlatList<Message>>(null);
  const thread = social.threads[id] ?? [];
  const matched = plans.some((plan) => plan.person.id === id && plan.reason !== 'alike');

  useEffect(() => {
    openThread(id);
    return () => openThread(null);
  }, [id, openThread]);

  if (!person) {
    return (
      <Screen edges={['top', 'bottom']}>
        <BackBar />
        <EmptyState icon="chat" title="No one here" body="This conversation is not available." />
      </Screen>
    );
  }

  function send() {
    if (!person || draft.trim().length === 0) {
      return;
    }
    tap();
    sendMessage(id, draft, person.name);
    setDraft('');
  }

  const last = thread[thread.length - 1];
  const waiting = last?.from === 'me';

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <BackBar />
        <View style={styles.header}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`View ${person.name}'s profile`}
            onPress={() => router.push(`/person/${person.id}` as Href)}
            style={styles.who}
          >
            <Image source={person.photo} style={styles.avatar} />
            <View>
              <Text style={styles.name}>{person.name}</Text>
              <Text style={styles.sub}>{matched ? 'Matched' : 'Not matched'}</Text>
            </View>
          </PressableScale>
          <SafetyMenu person={person} canUnmatch={matched} />
        </View>
        <Text style={styles.practice}>Practice chat. Replies are automatic. Live messaging needs a server.</Text>
        <FlatList
          ref={list}
          data={thread}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messages}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <EmptyState icon="chat" title={`Say hi to ${person.name.split(' ')[0]}`} body="Keep it kind and meet in public." />
          }
          ListFooterComponent={waiting ? <Text style={styles.typing}>{person.name.split(' ')[0]} is typing…</Text> : undefined}
          renderItem={({ item }) => (
            <Animated.View
              entering={FadeInDown.duration(220)}
              style={[styles.bubbleRow, item.from === 'me' ? styles.mine : styles.theirs]}
            >
              <Glass
                tint={item.from === 'me' ? colors.coral : colors.card}
                scheme={item.from === 'me' ? 'dark' : 'light'}
                style={styles.bubble}
              >
                <Text style={[styles.bubbleText, item.from === 'me' && styles.bubbleTextMine]}>{item.text}</Text>
              </Glass>
              <Text style={styles.time}>{formatWhen(item.at)}</Text>
            </Animated.View>
          )}
        />
        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Message"
            placeholderTextColor={colors.placeholder}
            onSubmitEditing={send}
            returnKeyType="send"
            style={styles.input}
          />
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Send"
            accessibilityState={{ disabled: draft.trim().length === 0 }}
            onPress={send}
            style={[styles.send, draft.trim().length === 0 && styles.sendOff]}
          >
            <Icon name="send" size={20} color={colors.foam} />
          </PressableScale>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.xl,
    paddingBottom: space.sm,
  },
  who: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  name: {
    ...type.title,
    color: colors.foam,
  },
  sub: {
    ...type.caption,
    color: colors.mist,
  },
  practice: {
    ...type.caption,
    paddingHorizontal: space.xl,
    paddingBottom: space.md,
    color: colors.mist,
  },
  messages: {
    flexGrow: 1,
    paddingTop: space.sm,
    paddingHorizontal: space.xl,
    paddingBottom: space.md,
    gap: space.sm,
  },
  bubbleRow: {
    maxWidth: '82%',
  },
  mine: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  theirs: {
    alignSelf: 'flex-start',
  },
  bubble: {
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  bubbleText: {
    ...type.body,
    color: colors.ink,
  },
  bubbleTextMine: {
    color: colors.foam,
  },
  time: {
    ...type.caption,
    marginTop: 2,
    fontSize: 11,
    color: colors.mist,
  },
  typing: {
    ...type.caption,
    marginTop: space.sm,
    color: colors.mist,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.xl,
    paddingTop: space.sm,
    paddingBottom: space.sm,
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    color: colors.ink,
    fontSize: 17,
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coral,
  },
  sendOff: {
    opacity: 0.45,
  },
});
