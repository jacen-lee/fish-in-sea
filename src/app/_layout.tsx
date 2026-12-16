import { type ReactNode } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import WelcomeScreen from '@/app/index';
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

  return (
    <View style={styles.gate}>
      {children}
      {loggedIn ? null : (
        <View style={styles.loginCover}>
          <WelcomeScreen />
        </View>
      )}
    </View>
  );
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
  gate: {
    flex: 1,
  },
  loginCover: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.sea,
  },
});
