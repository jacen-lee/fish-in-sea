import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

export type Provider = 'google' | 'apple' | 'meta' | 'x';

export type AuthResult =
  | { status: 'ok'; name?: string; email?: string }
  | { status: 'practice'; note: string }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

type OAuthProvider = Exclude<Provider, 'apple'>;

const clientIds: Record<OAuthProvider, string | undefined> = {
  google: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  meta: process.env.EXPO_PUBLIC_META_APP_ID,
  x: process.env.EXPO_PUBLIC_X_CLIENT_ID,
};

const setupName: Record<OAuthProvider, string> = {
  google: 'EXPO_PUBLIC_GOOGLE_CLIENT_ID',
  meta: 'EXPO_PUBLIC_META_APP_ID',
  x: 'EXPO_PUBLIC_X_CLIENT_ID',
};

const labels: Record<Provider, string> = {
  google: 'Google',
  apple: 'Apple',
  meta: 'Meta',
  x: 'X',
};

const endpoints: Record<
  Exclude<OAuthProvider, 'google'>,
  {
    discovery: AuthSession.DiscoveryDocument;
    scopes: string[];
    profile: (token: string) => Promise<{ name?: string; email?: string }>;
  }
> = {
  meta: {
    discovery: {
      authorizationEndpoint: 'https://www.facebook.com/v19.0/dialog/oauth',
      tokenEndpoint: 'https://graph.facebook.com/v19.0/oauth/access_token',
    },
    scopes: ['public_profile', 'email'],
    profile: async (token) => {
      const response = await fetch(
        `https://graph.facebook.com/me?fields=name,email&access_token=${encodeURIComponent(token)}`,
      );
      const body = (await response.json()) as { name?: string; email?: string };
      return { name: body.name, email: body.email };
    },
  },
  x: {
    discovery: {
      authorizationEndpoint: 'https://twitter.com/i/oauth2/authorize',
      tokenEndpoint: 'https://api.twitter.com/2/oauth2/token',
    },
    scopes: ['tweet.read', 'users.read'],
    profile: async (token) => {
      const response = await fetch('https://api.twitter.com/2/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = (await response.json()) as { data?: { name?: string } };
      return { name: body.data?.name };
    },
  },
};

export function providerReady(provider: Provider) {
  if (provider === 'apple') {
    return Platform.OS === 'ios';
  }
  return Boolean(clientIds[provider]);
}

export async function authenticate(provider: Provider): Promise<AuthResult> {
  try {
    if (provider === 'apple') {
      return await signInWithApple();
    }
    const clientId = clientIds[provider];
    if (!clientId) {
      return {
        status: 'practice',
        note: `${labels[provider]} is not set up yet. Add ${setupName[provider]} to .env for the real sign-in. Using a practice sign-in for now.`,
      };
    }
    return provider === 'google' ? await signInWithGoogle(clientId) : await signInWithOAuth(provider, clientId);
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : `${labels[provider]} sign-in failed.`,
    };
  }
}

async function signInWithApple(): Promise<AuthResult> {
  if (Platform.OS !== 'ios' || !(await AppleAuthentication.isAvailableAsync())) {
    return {
      status: 'practice',
      note: 'Sign in with Apple only works on an iPhone build. Using a practice sign-in for now.',
    };
  }
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
    const name = [credential.fullName?.givenName, credential.fullName?.familyName]
      .filter((part): part is string => Boolean(part))
      .join(' ');
    return { status: 'ok', name: name || undefined, email: credential.email ?? undefined };
  } catch (error) {
    if ((error as { code?: string }).code === 'ERR_REQUEST_CANCELED') {
      return { status: 'cancelled' };
    }
    throw error;
  }
}

async function signInWithGoogle(clientId: string): Promise<AuthResult> {
  const discovery = await AuthSession.fetchDiscoveryAsync('https://accounts.google.com');
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'fishinsea', path: 'auth' });
  const request = new AuthSession.AuthRequest({
    clientId,
    redirectUri,
    scopes: ['openid', 'profile', 'email'],
    responseType: AuthSession.ResponseType.Code,
    usePKCE: true,
  });
  const result = await request.promptAsync(discovery);
  if (result.type !== 'success') {
    return result.type === 'error'
      ? { status: 'error', message: result.error?.message ?? 'Google sign-in failed.' }
      : { status: 'cancelled' };
  }
  const token = await AuthSession.exchangeCodeAsync(
    {
      clientId,
      code: result.params.code,
      redirectUri,
      extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : {},
    },
    discovery,
  );
  const info = await AuthSession.fetchUserInfoAsync(token, discovery);
  return { status: 'ok', name: info.name as string | undefined, email: info.email as string | undefined };
}

async function signInWithOAuth(provider: Exclude<OAuthProvider, 'google'>, clientId: string): Promise<AuthResult> {
  const { discovery, scopes, profile } = endpoints[provider];
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'fishinsea', path: 'auth' });
  const request = new AuthSession.AuthRequest({
    clientId,
    redirectUri,
    scopes,
    responseType: AuthSession.ResponseType.Code,
    usePKCE: true,
  });
  const result = await request.promptAsync(discovery);
  if (result.type !== 'success') {
    return result.type === 'error'
      ? { status: 'error', message: result.error?.message ?? `${labels[provider]} sign-in failed.` }
      : { status: 'cancelled' };
  }
  const token = await AuthSession.exchangeCodeAsync(
    {
      clientId,
      code: result.params.code,
      redirectUri,
      extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : {},
    },
    discovery,
  );
  const person = await profile(token.accessToken);
  return { status: 'ok', ...person };
}
