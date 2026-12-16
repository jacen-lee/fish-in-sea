import { type ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, type GlassColorScheme } from 'expo-glass-effect';
import { colors } from '@/theme';

const nativeGlass = Platform.OS === 'ios' && isGlassEffectAPIAvailable();
const blurFallback = Platform.OS === 'ios' || Platform.OS === 'web';

export function Glass({
  children,
  style,
  tint = colors.card,
  scheme = 'light',
  interactive = false,
  clear = false,
  rim = true,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  tint?: string;
  scheme?: GlassColorScheme;
  interactive?: boolean;
  clear?: boolean;
  rim?: boolean;
}) {
  const frame = rim ? styles.rim : null;
  if (nativeGlass) {
    return (
      <GlassView
        style={[frame, style]}
        tintColor={tint}
        colorScheme={scheme}
        isInteractive={interactive}
        glassEffectStyle={clear ? 'clear' : 'regular'}
      >
        {children}
      </GlassView>
    );
  }
  if (blurFallback) {
    return (
      <View style={[frame, styles.clip, style]}>
        <BlurView
          intensity={40}
          tint={scheme === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: tint, opacity: clear ? 0.45 : 0.86 }]} />
        {children}
      </View>
    );
  }
  return <View style={[frame, { backgroundColor: tint }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  rim: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.42)',
    overflow: 'hidden',
  },
  clip: {
    overflow: 'hidden',
  },
});
