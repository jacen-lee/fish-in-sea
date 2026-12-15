import { type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView, type Edges } from 'react-native-safe-area-context';
import { colors } from '@/theme';

export function Screen({
  children,
  edges = ['top'],
}: {
  children: ReactNode;
  edges?: Edges;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.sea,
  },
});
