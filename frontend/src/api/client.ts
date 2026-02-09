import { API_BASE } from "@/api/config";
import { parseApiError } from "@/api/errors";
import { tokenStore } from "@/api/tokenStore";
import type { TokenPair } from "@/types/auth";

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
      throw new Error(await parseApiError(retry));
    }
    return (await retry.json()) as T;
  }

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return (await response.json()) as T;
}
