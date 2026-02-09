import { useEffect, useState } from "react";
import { tokenStore } from "@/api/tokenStore";
import { getCurrentUser, signIn, signUp, updateCurrentUser } from "@/api/endpoints";
import type { TokenPair } from "@/types/auth";
import type { UserOut } from "@/types/user";

export type AuthMode = "signin" | "signup";

export function useAuth() {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [authError, setAuthError] = useState<string | null>(null);
  const [tokens, setTokens] = useState<TokenPair | null>(() => tokenStore.get());
  const [user, setUser] = useState<UserOut | null>(null);

  useEffect(() => {
    if (!tokens) {
      setUser(null);
      return;
    }
    void loadUser();
  }, [tokens]);

  async function loadUser() {
    try {
      const data = await getCurrentUser();
      setUser(data);
    } catch {
      tokenStore.clear();
      setTokens(null);
      setUser(null);
    }
  }

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    const form = new FormData(event.currentTarget);
    try {
      await signUp({
        email: form.get("email"),
        password: form.get("password"),
        full_name: form.get("full_name"),
        phone_number: form.get("phone_number")
      });
      setMode("signin");
    } catch (error) {
      setAuthError((error as Error).message);
    }
  }

  async function handleSignin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    const form = new FormData(event.currentTarget);
    try {
      const nextTokens = await signIn({
        email: form.get("email"),
        password: form.get("password")
      });
      tokenStore.set(nextTokens);
      setTokens(nextTokens);
      return true;
    } catch (error) {
      setAuthError((error as Error).message);
      return false;
    }
  }

  async function updateProfile(payload: {
    full_name: string;
    email: string;
    phone_number: string;
  }) {
    const updated = await updateCurrentUser({
      full_name: payload.full_name,
      email: payload.email,
      phone_number: payload.phone_number
    });
    setUser(updated);
    return updated;
  }

  function handleSignOut() {
    tokenStore.clear();
    setTokens(null);
    setUser(null);
  }

  return {
    mode,
    setMode,
    authError,
    tokens,
    user,
    setUser,
    setTokens,
    handleSignup,
    handleSignin,
    handleSignOut,
    updateProfile
  };
}
