import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Session, User, AuthError } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { posthog } from "../lib/posthog";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthContextValue {
  user:             User | null;
  session:          Session | null;
  loading:          boolean;
  signUp:           (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signIn:           (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signOut:          () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // ── TRACKING GUARD ────────────────────────────────────────────────────────
  //
  // WHY THIS EXISTS:
  // Supabase fires onAuthStateChange("SIGNED_IN") in several situations that
  // are NOT a fresh login:
  //   • Token refresh (every ~60 min while the tab is open)
  //   • Tab re-focus when the token is near expiry
  //   • Initial hydration in some browser/network configurations
  //
  // Without a guard, posthog.capture("Auth_Sign_In_Success") fires on every
  // token refresh — easily dozens of times per session per user.
  //
  // The ref stores the user ID we last sent an analytics event for.
  // We only fire when the ID transitions from null/different → new value,
  // i.e. a genuine sign-in, not a token refresh for an already-known user.
  //
  // useRef (not useState) is deliberate: changing it must never cause a
  // re-render, and it survives across React StrictMode double-invocations
  // because refs are not reset between the two mounts.
  const lastTrackedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    // ── 1. Hydrate the session on mount (no analytics — just state) ──────────
    // getSession() resolves the persisted session from localStorage/cookies.
    // We do NOT fire analytics here because onAuthStateChange will also fire
    // INITIAL_SESSION or SIGNED_IN synchronously after this, and we want
    // a single, deduplicated analytics path.
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // ── 2. Listen for ALL auth state changes ─────────────────────────────────
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // Always keep React state in sync
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // ── SIGNED_IN — deduplicated via ref ──────────────────────────────────
        if (event === "SIGNED_IN" && session?.user) {
          const { id, email, user_metadata, app_metadata } = session.user;
          const provider = (app_metadata?.provider ?? "email") as string;

          // Guard: only fire if this is a different user ID than the last
          // tracked one. Token refreshes arrive with the same ID → skipped.
          if (lastTrackedUserIdRef.current !== id) {
            lastTrackedUserIdRef.current = id;

            // posthog.identify links all future events to this person.
            // Safe to call on every genuine sign-in — PostHog deduplicates
            // by distinct_id and merges properties rather than creating
            // duplicate person records.
            posthog.identify(id, {
              email,
              name:          user_metadata?.full_name  ?? undefined,
              avatar_url:    user_metadata?.avatar_url ?? undefined,
              auth_provider: provider,
            });

            posthog.capture("Auth_Sign_In_Success", {
              method: provider === "google" ? "google" : "email",
            });
          }
        }

        // ── SIGNED_OUT ────────────────────────────────────────────────────────
        if (event === "SIGNED_OUT") {
          // Clear the guard so the next sign-in fires analytics again
          lastTrackedUserIdRef.current = null;

          posthog.capture("Auth_Signed_Out", {});
          // posthog.reset() generates a fresh anonymous distinct_id so the
          // next session is not linked to the previous user's data.
          posthog.reset();
        }
      }
    );

    return () => subscription.unsubscribe();
    // Empty deps array: this effect must run exactly once for the lifetime
    // of the AuthProvider. Adding any deps would re-register the listener
    // on every render, multiplying events.
  }, []);

  // ── Auth methods ──────────────────────────────────────────────────────────

  const signUp = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    return { error };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      // redirectTo uses the current origin so it works on localhost AND prod
      // without any hardcoded URLs.
      options: { redirectTo: `${window.location.origin}/` },
    });
    return { error };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    // Note: analytics (Auth_Signed_Out + posthog.reset) are handled in the
    // onAuthStateChange listener above, not here, so they fire regardless of
    // whether signOut was called programmatically or by another tab/device.
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}