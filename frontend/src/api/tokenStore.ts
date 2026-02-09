import { TOKEN_STORAGE_KEY } from "@/constants/storage";
import type { TokenPair } from "@/types/auth";

function isTokenPair(value: unknown): value is TokenPair {
  if (!value || typeof value !== "object") {
    return false;
  }
  const tokenValue = value as Partial<TokenPair>;
  return (
    typeof tokenValue.access_token === "string" &&
    typeof tokenValue.refresh_token === "string" &&
    typeof tokenValue.token_type === "string"
  );
}

export const tokenStore = {
  get(): TokenPair | null {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as unknown;
      return isTokenPair(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },
  set(tokens: TokenPair) {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
  },
  clear() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};
