import type { Provider, StoredToken } from '@/logic/session';

export type ImportedPerson = {
  id: string;
  name: string;
  source: 'meta' | 'x';
};

/**
 * Everything the phone cannot do alone sits behind this one interface:
 * steps that need a client secret, and friend lists that provider APIs only
 * give to a server. Set EXPO_PUBLIC_API_URL to point at a server that
 * implements these four routes (see README, "Server contract").
 * Without it the practice backend answers, and the UI says so.
 */
export type Backend = {
  live: boolean;
  /** Meta: swap a short-lived token for a 60-day token. Needs the app secret. */
  exchangeMetaToken: (shortToken: string) => Promise<StoredToken | null>;
  /** X confidential clients and Meta long-lived tokens. Needs the client secret. */
  refreshToken: (provider: Exclude<Provider, 'apple'>, refreshToken: string) => Promise<StoredToken | null>;
  /** Meta and X only return friend and follower lists to a server with approved access. */
  importConnections: (provider: 'meta' | 'x', token: StoredToken) => Promise<ImportedPerson[]>;
  /** Tell the server to forget a connection when the user disconnects. */
  forget: (provider: Provider) => Promise<void>;
};

export const practiceNote =
  'Matching your friends needs a server. Fish in Sea is using practice people until one is connected.';

const practiceBackend: Backend = {
  live: false,
  exchangeMetaToken: async () => null,
  refreshToken: async () => null,
  importConnections: async () => [],
  forget: async () => {},
};

function httpBackend(base: string): Backend {
  async function post<T>(path: string, body: unknown): Promise<T | null> {
    try {
      const response = await fetch(`${base.replace(/\/$/, '')}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return response.ok ? ((await response.json()) as T) : null;
    } catch {
      return null;
    }
  }

  return {
    live: true,
    exchangeMetaToken: (shortToken) => post<StoredToken>('/auth/meta/exchange', { token: shortToken }),
    refreshToken: (provider, refreshToken) => post<StoredToken>(`/auth/${provider}/refresh`, { refreshToken }),
    importConnections: async (provider, token) =>
      (await post<ImportedPerson[]>(`/connections/${provider}`, { token: token.accessToken })) ?? [],
    forget: async (provider) => {
      await post(`/connections/${provider}/forget`, {});
    },
  };
}

const url = process.env.EXPO_PUBLIC_API_URL;

export const backend: Backend = url ? httpBackend(url) : practiceBackend;
