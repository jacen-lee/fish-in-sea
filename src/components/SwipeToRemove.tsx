import { useState, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';

const reveal = 112;

function createSwipe(translate: Animated.Value) {
  let open = false;

  function snap(next: boolean) {
    open = next;
    Animated.spring(translate, {
      toValue: next ? -reveal : 0,
      useNativeDriver: true,
      bounciness: 0,
      speed: 20,
    }).start();
  }

  return PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) =>
      Math.abs(gesture.dx) > 14 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.2,
    onPanResponderMove: (_, gesture) => {
      const base = open ? -reveal : 0;
      translate.setValue(Math.min(0, Math.max(-reveal, base + gesture.dx)));
    },
    onPanResponderRelease: (_, gesture) => {
      const base = open ? -reveal : 0;
      snap(base + gesture.dx < -reveal / 2);
    },
    onPanResponderTerminate: () => snap(open),
    onPanResponderTerminationRequest: () => !open,
  });
}

export function SwipeToRemove({ children, onRemove }: { children: ReactNode; onRemove: () => void }) {
  const [translate] = useState(() => new Animated.Value(0));
  const [pan] = useState(() => createSwipe(translate));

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
