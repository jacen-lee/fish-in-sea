import type { ConfigContext, ExpoConfig } from 'expo/config';

// Google's iOS client ID looks like "123-abc.apps.googleusercontent.com".
// The reversed form is the URL scheme Google redirects back to.
function googleScheme(clientId: string | undefined): string[] {
  const prefix = clientId?.replace('.apps.googleusercontent.com', '');
  return prefix ? [`com.googleusercontent.apps.${prefix}`] : [];
}

function metaScheme(appId: string | undefined): string[] {
  return appId ? [`fb${appId}`] : [];
}

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  scheme: [
    'fishinsea',
    'app.fishinsea',
    ...googleScheme(process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID),
    ...googleScheme(process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID),
    ...metaScheme(process.env.EXPO_PUBLIC_META_APP_ID),
  ],
  android: {
    ...config.android,
    package: 'app.fishinsea',
  },
});
