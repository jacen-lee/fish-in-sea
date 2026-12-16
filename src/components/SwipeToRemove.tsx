import { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { PressableScale } from '@/components/Motion';
import { select, warn } from '@/logic/haptics';
import { colors, radius } from '@/theme';

const reveal = 112;
const spring = { damping: 24, stiffness: 320, mass: 0.7 };

export function SwipeToRemove({ children, onRemove }: { children: ReactNode; onRemove: () => void }) {
  const translate = useSharedValue(0);
  const start = useSharedValue(0);

  const pan = Gesture.Pan()
    .activeOffsetX([-14, 14])
    .failOffsetY([-12, 12])
    .onStart(() => {
      start.set(translate.get());
    })
    .onUpdate((event) => {
      translate.set(Math.min(0, Math.max(-reveal, start.get() + event.translationX)));
    })
    .onEnd((event) => {
      const wasOpen = start.get() < -reveal / 2;
      const open = start.get() + event.translationX < -reveal / 2;
      translate.set(withSpring(open ? -reveal : 0, spring));
      if (open !== wasOpen) {
        scheduleOnRN(select);
      }
    });

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: translate.get() }] }));
  const actionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translate.get(), [-reveal, -40, 0], [1, 0, 0], Extrapolation.CLAMP),
  }));

  return (
    <View style={styles.clip}>
      <Animated.View style={[styles.action, actionStyle]} pointerEvents="box-none">
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Remove"
          haptic={false}
          onPress={() => {
            warn();
            onRemove();
          }}
          style={styles.pill}
        >
          <Text style={styles.actionLabel}>Remove</Text>
        </PressableScale>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={slide}>{children}</Animated.View>
      </GestureDetector>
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
    borderRadius: radius.pill,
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
