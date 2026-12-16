import { useRef, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';

const reveal = 112;

export function SwipeToRemove({ children, onRemove }: { children: ReactNode; onRemove: () => void }) {
  const translate = useRef(new Animated.Value(0)).current;
  const open = useRef(false);

  function snap(next: boolean) {
    open.current = next;
    Animated.spring(translate, {
      toValue: next ? -reveal : 0,
      useNativeDriver: true,
      bounciness: 0,
      speed: 20,
    }).start();
  }

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 14 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.2,
      onPanResponderMove: (_, gesture) => {
        const base = open.current ? -reveal : 0;
        translate.setValue(Math.min(0, Math.max(-reveal, base + gesture.dx)));
      },
      onPanResponderRelease: (_, gesture) => {
        const base = open.current ? -reveal : 0;
        snap(base + gesture.dx < -reveal / 2);
      },
      onPanResponderTerminate: () => snap(open.current),
      onPanResponderTerminationRequest: () => !open.current,
    }),
  ).current;

  const revealOpacity = translate.interpolate({
    inputRange: [-reveal, -40, 0],
    outputRange: [1, 0, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.clip}>
      <Animated.View style={[styles.action, { opacity: revealOpacity }]} pointerEvents="box-none">
        <Pressable accessibilityRole="button" accessibilityLabel="Remove" onPress={onRemove} style={styles.pill}>
          <Text style={styles.actionLabel}>Remove</Text>
        </Pressable>
      </Animated.View>
      <Animated.View style={{ transform: [{ translateX: translate }] }} {...pan.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
    borderRadius: 18,
  },
  action: {
    position: 'absolute',
    top: 0,
    right: 8,
    bottom: 0,
    width: reveal - 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.coral,
  },
  actionLabel: {
    color: colors.foam,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
