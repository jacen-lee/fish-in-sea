import { type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { Glass } from '@/components/Glass';
import { PressableScale } from '@/components/Motion';
import { colors, radius, space, type } from '@/theme';

export type SheetAction = {
  label: string;
  onPress: () => void;
  destructive?: boolean;
};

export function Sheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} style={styles.scrim}>
        <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <View pointerEvents="box-none" style={styles.stage}>
        <Animated.View entering={SlideInDown.springify().damping(22)} exiting={SlideOutDown.duration(180)}>
          <Glass scheme="dark" tint={colors.deep} style={styles.sheet}>
            <View style={styles.grabber} />
            {title ? <Text style={styles.title}>{title}</Text> : null}
            {children}
          </Glass>
        </Animated.View>
      </View>
    </Modal>
  );
}

export function ActionSheet({
  visible,
  title,
  actions,
  onClose,
}: {
  visible: boolean;
  title?: string;
  actions: SheetAction[];
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      {actions.map((action) => (
        <PressableScale
          key={action.label}
          accessibilityRole="button"
          onPress={() => {
            onClose();
            action.onPress();
          }}
          style={styles.row}
        >
          <Text style={[styles.rowLabel, action.destructive && styles.rowDestructive]}>{action.label}</Text>
        </PressableScale>
      ))}
      <PressableScale accessibilityRole="button" onPress={onClose} style={styles.row}>
        <Text style={styles.rowLabel}>Cancel</Text>
      </PressableScale>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },
  stage: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: space.md,
    paddingBottom: space.xxl,
  },
  sheet: {
    borderRadius: radius.xl,
    padding: space.lg,
    paddingTop: space.sm,
  },
  grabber: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 3,
    marginBottom: space.md,
    backgroundColor: colors.hairline,
  },
  title: {
    ...type.label,
    marginBottom: space.sm,
    textAlign: 'center',
    color: colors.mist,
  },
  row: {
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
  rowLabel: {
    ...type.heading,
    fontSize: 18,
    color: colors.foam,
  },
  rowDestructive: {
    color: colors.coral,
  },
});
