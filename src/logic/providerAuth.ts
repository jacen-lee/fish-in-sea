import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { backend } from '@/logic/backend';
import type { Provider, StoredToken } from '@/logic/session';

WebBrowser.maybeCompleteAuthSession();

export type { Provider };

export type AuthResult =
  | { status: 'ok'; name?: string; email?: string; token?: StoredToken; appleUser?: string }
  | { status: 'practice'; note: string }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

type OAuthProvider = Exclude<Provider, 'apple'>;

const env = process.env;

const labels: Record<Provider, string> = {
  google: 'Google',
  apple: 'Apple',
  meta: 'Meta',
  x: 'X',
};

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

const googleId = Platform.select({
  ios: env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  android: env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  default: env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

const clientIds: Record<OAuthProvider, string | undefined> = {
  google: googleId,
  meta: env.EXPO_PUBLIC_META_APP_ID,
  x: env.EXPO_PUBLIC_X_CLIENT_ID,
};

const setupName: Record<OAuthProvider, string> = {
  google: Platform.select({
    ios: 'EXPO_PUBLIC_GOOGLE_CLIENT_ID',
    android: 'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID',
    default: 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
  }),
  meta: 'EXPO_PUBLIC_META_APP_ID',
  x: 'EXPO_PUBLIC_X_CLIENT_ID',
};

const googleDiscovery = 'https://accounts.google.com';

const xDiscovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://x.com/i/oauth2/authorize',
  tokenEndpoint: 'https://api.x.com/2/oauth2/token',
  revocationEndpoint: 'https://api.x.com/2/oauth2/revoke',
};

const metaDiscovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://www.facebook.com/v21.0/dialog/oauth',
  tokenEndpoint: 'https://graph.facebook.com/v21.0/oauth/access_token',
};

export function redirectUriFor(provider: OAuthProvider, clientId: string) {
  if (provider === 'google') {
    if (Platform.OS === 'ios') {
      return `com.googleusercontent.apps.${clientId.replace('.apps.googleusercontent.com', '')}:/oauthredirect`;
    }
    if (Platform.OS === 'android') {
      return 'app.fishinsea:/oauthredirect';
    }
    return AuthSession.makeRedirectUri();
  }
  if (provider === 'meta') {
    return `fb${clientId}://authorize`;
  }
  return AuthSession.makeRedirectUri({ scheme: 'fishinsea', path: 'auth' });
}

export function providerReady(provider: Provider) {
  if (provider === 'apple') {
    return Platform.OS === 'ios';
  }
  return Boolean(clientIds[provider]) && !isExpoGo && Platform.OS !== 'web';
}

function practice(provider: OAuthProvider): AuthResult {
  if (!clientIds[provider]) {
    return {
      status: 'practice',
      note: `${labels[provider]} is not set up yet. Add ${setupName[provider]} to .env for the real sign-in. Using a practice sign-in for now.`,
    };
  }
  return {
    status: 'practice',
    note: `${labels[provider]} sign-in needs a development build on a phone, not Expo Go or the web. Using a practice sign-in for now.`,
  };
}

function toStored(token: AuthSession.TokenResponse): StoredToken {
  return {
    accessToken: token.accessToken,
    refreshToken: token.refreshToken,
    expiresAt: token.expiresIn ? (token.issuedAt + token.expiresIn) * 1000 : undefined,
    scope: token.scope,
  };
}

export async function authenticate(provider: Provider): Promise<AuthResult> {
  try {
    if (provider === 'apple') {
      return await signInWithApple();
    }
    if (!providerReady(provider)) {
      return practice(provider);
    }
    const clientId = clientIds[provider] as string;
    if (provider === 'google') {
      return await signInWithGoogle(clientId);
    }
    if (provider === 'meta') {
      return await signInWithMeta(clientId);
    }
    return await signInWithX(clientId);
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
      note: 'Sign in with Apple only works on an iPhone. Using a practice sign-in for now.',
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
    return {
      status: 'ok',
      name: name || undefined,
      email: credential.email ?? undefined,
      appleUser: credential.user,
    };
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'ERR_REQUEST_CANCELED') {
      return { status: 'cancelled' };
    }
    if (code === 'ERR_REQUEST_NOT_HANDLED' || code === 'ERR_REQUEST_UNKNOWN') {
      return {
        status: 'practice',
        note: 'Sign in with Apple is not available here. Sign in to an Apple Account in Settings, or use a development build with the Apple capability. Using a practice sign-in for now.',
      };
    }
    throw error;
  }
}

async function promptCode(
  provider: OAuthProvider,
  clientId: string,
  discovery: AuthSession.DiscoveryDocument,
  scopes: string[],
) {
  const redirectUri = redirectUriFor(provider, clientId);
  const request = new AuthSession.AuthRequest({
    clientId,
    redirectUri,
    scopes,
    responseType: AuthSession.ResponseType.Code,
    usePKCE: true,
  });
  const result = await request.promptAsync(discovery);
  if (result.type !== 'success') {
    return {
      failure:
        result.type === 'error'
          ? ({ status: 'error', message: result.error?.message ?? `${labels[provider]} sign-in failed.` } as const)
          : ({ status: 'cancelled' } as const),
    };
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
  return { token: toStored(token), response: token };
}

async function signInWithGoogle(clientId: string): Promise<AuthResult> {
  const discovery = await AuthSession.fetchDiscoveryAsync(googleDiscovery);
  const got = await promptCode('google', clientId, discovery, ['openid', 'profile', 'email']);
  if (got.failure) {
    return got.failure;
  }
  const info = await AuthSession.fetchUserInfoAsync(got.response, discovery);
  return {
    status: 'ok',
    name: info.name as string | undefined,
    email: info.email as string | undefined,
    token: got.token,
  };
}

async function signInWithX(clientId: string): Promise<AuthResult> {
  const got = await promptCode('x', clientId, xDiscovery, ['tweet.read', 'users.read', 'offline.access']);
  if (got.failure) {
    return got.failure;
  }
  const response = await fetch('https://api.x.com/2/users/me', {
    headers: { Authorization: `Bearer ${got.token.accessToken}` },
  });
  const body = (await response.json()) as { data?: { name?: string } };
  return { status: 'ok', name: body.data?.name, token: got.token };
}

async function signInWithMeta(clientId: string): Promise<AuthResult> {
  const redirectUri = redirectUriFor('meta', clientId);
  const request = new AuthSession.AuthRequest({
    clientId,
    redirectUri,
    scopes: ['public_profile', 'email'],
    responseType: AuthSession.ResponseType.Token,
    usePKCE: false,
  });
  const result = await request.promptAsync(metaDiscovery);
  if (result.type !== 'success') {
    return result.type === 'error'
      ? { status: 'error', message: result.error?.message ?? 'Meta sign-in failed.' }
      : { status: 'cancelled' };
  }
  const expires = Number(result.params.expires_in);
  let token: StoredToken = {
    accessToken: result.params.access_token,
    expiresAt: Number.isFinite(expires) ? Date.now() + expires * 1000 : undefined,
  };
  const longLived = await backend.exchangeMetaToken(token.accessToken);
  if (longLived) {
    token = longLived;
  }
  const response = await fetch(
    `https://graph.facebook.com/me?fields=name,email&access_token=${encodeURIComponent(token.accessToken)}`,
  );
  const body = (await response.json()) as { name?: string; email?: string };
  return { status: 'ok', name: body.name, email: body.email, token };
}

export async function refreshToken(
  provider: Exclude<Provider, 'apple'>,
  token: StoredToken,
): Promise<StoredToken | null> {
  try {
    const clientId = clientIds[provider];
    if (token.refreshToken && clientId && provider !== 'meta') {
      const discovery = provider === 'google' ? await AuthSession.fetchDiscoveryAsync(googleDiscovery) : xDiscovery;
      const next = await AuthSession.refreshAsync({ clientId, refreshToken: token.refreshToken }, discovery);
      return { ...toStored(next), refreshToken: next.refreshToken ?? token.refreshToken };
    }
    if (token.refreshToken) {
      return await backend.refreshToken(provider, token.refreshToken);
    }
    return provider === 'meta' ? await backend.exchangeMetaToken(token.accessToken) : null;
  } catch {
    return null;
  }
}

export async function revokeToken(provider: Exclude<Provider, 'apple'>, token: StoredToken) {
  try {
    const clientId = clientIds[provider];
    if (provider === 'meta') {
      await fetch(`https://graph.facebook.com/me/permissions?access_token=${encodeURIComponent(token.accessToken)}`, {
        method: 'DELETE',
      });
    } else if (clientId) {
      const discovery = provider === 'google' ? await AuthSession.fetchDiscoveryAsync(googleDiscovery) : xDiscovery;
      await AuthSession.revokeAsync({ token: token.refreshToken ?? token.accessToken, clientId }, discovery);
    }
  } catch {
    // Revoking is best effort. The token is deleted from this phone either way.
  }
  await backend.forget(provider);
}

export async function appleStillValid(user: string) {
  try {
    const state = await AppleAuthentication.getCredentialStateAsync(user);
    return state === AppleAuthentication.AppleAuthenticationCredentialState.AUTHORIZED;
  } catch {
    return true;
  }
}
