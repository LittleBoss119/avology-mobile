import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "../../lib/supabase";
import {
  getCurrentProfile,
  signInWithEmail,
  signOutCurrentSession,
  signUpWithEmail,
} from "./auth.api";
import type {
  AuthContextValue,
  Profile,
  SignInPayload,
  SignUpPayload,
} from "./auth.types";

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfileByUserId = useCallback(async (userId: string) => {
    const profileData = await getCurrentProfile(userId);
    setProfile(profileData);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user?.id) {
      setProfile(null);
      return;
    }

    await loadProfileByUserId(user.id);
  }, [loadProfileByUserId, user?.id]);

  useEffect(() => {
    let isMounted = true;

    async function loadSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (error) {
        setSession(null);
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const currentSession = data.session;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        try {
          await loadProfileByUserId(currentSession.user.id);
        } catch {
          setProfile(null);
        }
      } else {
        setProfile(null);
      }

      if (isMounted) {
        setLoading(false);
      }
    }

    loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, nextSession) => {
        setSession(nextSession);
        setUser(nextSession?.user ?? null);

        if (nextSession?.user) {
          try {
            await loadProfileByUserId(nextSession.user.id);
          } catch {
            setProfile(null);
          }
        } else {
          setProfile(null);
        }
      }
    );

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfileByUserId]);

  async function signUp(payload: SignUpPayload) {
    await signUpWithEmail(payload);
  }

  async function signIn(payload: SignInPayload) {
    await signInWithEmail(payload);
  }

  async function signOut() {
    await signOutCurrentSession();
    setSession(null);
    setUser(null);
    setProfile(null);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      loading,
      signUp,
      signIn,
      signOut,
      refreshProfile,
    }),
    [session, user, profile, loading, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
