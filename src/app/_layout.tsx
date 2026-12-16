import { useEffect, type ReactNode } from 'react';
import { Stack, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SeaProvider, useSea } from '@/state/sea';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SeaProvider>
        <StatusBar style="light" />
        <View style={styles.stage}>
          <View style={styles.phone}>
            <LoginGate>
              <Stack
                screenOptions={{
                  headerShown: false,
                  gestureEnabled: true,
                  fullScreenGestureEnabled: true,
                  animationMatchesGesture: true,
                  contentStyle: { backgroundColor: colors.sea },
                }}
              />
            </LoginGate>
          </View>
        </View>
      </SeaProvider>
    </SafeAreaProvider>
  );
}

function LoginGate({ children }: { children: ReactNode }) {
  const { loggedIn } = useSea();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loggedIn && pathname !== '/') {
      router.replace('/');
    }
  }, [loggedIn, pathname, router]);

  return children;
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    backgroundColor: colors.deep,
    alignItems: 'center',
  },
  phone: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.sea,
  },
});
