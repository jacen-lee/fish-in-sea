import { type ReactNode, useEffect } from 'react';
import { type Href, router, Stack } from 'expo-router';
import * as Linking from 'expo-linking';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MatchMoment } from '@/components/MatchMoment';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { SeaProvider, useSea } from '@/state/sea';
import { colors, type } from '@/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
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
                >
                  <Stack.Screen name="intro" options={{ animation: 'fade', gestureEnabled: false }} />
                  <Stack.Screen name="alerts" options={{ animation: 'slide_from_bottom' }} />
                </Stack>
                <MatchMoment />
              </LoginGate>
            </View>
          </View>
        </SeaProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function LoginGate({ children }: { children: ReactNode }) {
  const { loggedIn, ready } = useSea();

  useEffect(() => {
    if (!__DEV__ || !ready || !loggedIn) {
      return;
    }
    void Linking.getInitialURL().then((url) => {
      const path = url?.includes('autologin=1') ? url.split('/--/')[1]?.replace(/[?&]autologin=1/, '') : undefined;
      if (path) {
        setTimeout(() => router.push(`/${path}` as Href), 600);
      }
    });
  }, [loggedIn, ready]);

  return (
    <View style={styles.gate}>
      {children}
      {ready ? null : (
        <View style={styles.loginCover}>
          <View style={styles.splash}>
            <View style={styles.mark}>
              <Text style={styles.markLetter}>F</Text>
            </View>
            <ActivityIndicator color={colors.mist} style={styles.spinner} />
          </View>
        </View>
      )}
      {ready && !loggedIn ? (
        <View style={styles.loginCover}>
          <WelcomeScreen />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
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
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sea,
  },
  mark: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderColor: colors.foam,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markLetter: {
    ...type.display,
    color: colors.foam,
  },
  spinner: {
    marginTop: 24,
  },
});
