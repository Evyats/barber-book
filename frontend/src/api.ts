export const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";

export type TokenPair = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

const storageKey = "barberbook_tokens";

export const tokenStore = {
  get(): TokenPair | null {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as TokenPair) : null;
  },
  set(tokens: TokenPair) {
    localStorage.setItem(storageKey, JSON.stringify(tokens));
  },
  clear() {
    localStorage.removeItem(storageKey);
  }
};

async function refreshToken(tokens: TokenPair): Promise<TokenPair> {
  const response = await fetch(`${API_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: tokens.refresh_token })
  });

  if (!response.ok) {
    throw new Error("Unable to refresh");
  }

  const data = (await response.json()) as TokenPair;
  tokenStore.set(data);
  return data;
}

export async function apiFetch<T>(input: string, init: RequestInit = {}): Promise<T> {
  const tokens = tokenStore.get();
  const headers = new Headers(init.headers ?? {});
  if (tokens?.access_token) {
    headers.set("Authorization", `Bearer ${tokens.access_token}`);
  }
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${input}`, {
    ...init,
    headers
  });

  if (response.status === 401 && tokens?.refresh_token) {
    const refreshed = await refreshToken(tokens);
    const retryHeaders = new Headers(init.headers ?? {});
    retryHeaders.set("Authorization", `Bearer ${refreshed.access_token}`);
    if (!retryHeaders.has("Content-Type") && init.body) {
      retryHeaders.set("Content-Type", "application/json");
    }
    const retry = await fetch(`${API_BASE}${input}`, {
      ...init,
      headers: retryHeaders
    });
    if (!retry.ok) {
      throw new Error(await retry.text());
    }
    return (await retry.json()) as T;
  }

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return (await response.json()) as T;
}
