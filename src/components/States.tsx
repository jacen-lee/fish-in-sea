import { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Fade, PressableScale } from '@/components/Motion';
import { Icon, type IconName } from '@/components/Icon';
import { colors, radius, space, type } from '@/theme';

export function EmptyState({
  icon,
  title,
  body,
  action,
  onAction,
}: {
  icon: IconName;
  title: string;
  body?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <Fade style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={26} color={colors.mist} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {body ? <Text style={styles.emptyBody}>{body}</Text> : null}
      {action && onAction ? (
        <PressableScale accessibilityRole="button" onPress={onAction} style={styles.emptyAction}>
          <Text style={styles.emptyActionLabel}>{action}</Text>
        </PressableScale>
      ) : null}
    </Fade>
  );
}

export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const pulse = useSharedValue(0.45);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      return;
    }
    pulse.set(
      withRepeat(
        withSequence(withTiming(0.9, { duration: 700, easing: Easing.inOut(Easing.quad) }), withTiming(0.45, { duration: 700 })),
        -1,
      ),
    );
  }, [pulse, reduced]);

  const animated = useAnimatedStyle(() => ({ opacity: pulse.get() }));
  return <Animated.View accessibilityElementsHidden style={[styles.skeleton, style, animated]} />;
}

export function CardSkeletons({ count = 3 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading" style={styles.skeletonList}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.skeletonRow}>
          <Skeleton style={styles.skeletonPhoto} />
          <View style={styles.skeletonCopy}>
            <Skeleton style={styles.skeletonLine} />
            <Skeleton style={[styles.skeletonLine, styles.skeletonShort]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    paddingVertical: space.xxl,
    paddingHorizontal: space.lg,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(231,243,239,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
  },
  emptyTitle: {
    ...type.title,
    marginTop: space.md,
    color: colors.foam,
    textAlign: 'center',
  },
  emptyBody: {
    ...type.body,
    marginTop: space.sm,
    color: colors.mist,
    textAlign: 'center',
  },
  emptyAction: {
    marginTop: space.lg,
    minHeight: 44,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyActionLabel: {
    ...type.label,
    color: colors.foam,
  },
  skeleton: {
    backgroundColor: 'rgba(231,243,239,0.14)',
    borderRadius: radius.sm,
  },
  skeletonList: {
    gap: space.md,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'center',
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(231,243,239,0.06)',
  },
  skeletonPhoto: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
  },
  skeletonCopy: {
    flex: 1,
    gap: space.sm,
  },
  skeletonLine: {
    height: 14,
  },
  skeletonShort: {
    width: '55%',
  },
});
