import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edges } from 'react-native-safe-area-context';
import { colors } from '@/theme';

export function Screen({
  children,
  edges = ['top'],
  corner,
}: {
  children: ReactNode;
  edges?: Edges;
  corner?: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      {children}
      {corner ? <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>{corner}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.sea,
  },
});
