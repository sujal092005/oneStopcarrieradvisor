"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { ShieldCheck, Sparkles, Circle } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  type AuthError,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useUser } from "@/hooks/useUser";
import {
  auth,
  firebaseConfigError,
  firebaseReady,
  googleProvider,
} from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();
  const { state, save } = useOnboarding();
  const { update } = useUser();
  const [name, setName] = React.useState(state.name || "");
  const [email, setEmail] = React.useState(state.email || "");
  const [password, setPassword] = React.useState("");
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const emailOk = /\S+@\S+\.\S+/.test(email.trim());

  function completeLogin(userName: string, userEmail: string) {
    const next = {
      ...state,
      started: true,
      loggedIn: true,
      name: userName,
      email: userEmail,
    };
    save(next);
    update({ name: next.name });
    router.push("/career");
  }

  async function submit() {
    if (!auth || !firebaseReady) {
      setError(
        firebaseConfigError ??
          "Firebase config missing. Fill all NEXT_PUBLIC_FIREBASE_* values.",
      );
      return;
    }
    if (!emailOk || password.length < 6) return;
    setLoading(true);
    setError(null);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        completeLogin(
          name.trim() || cred.user.displayName || "Learner",
          cred.user.email || email.trim(),
        );
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        completeLogin(
          cred.user.displayName || name.trim() || "Learner",
          cred.user.email || email.trim(),
        );
      }
    } catch (e) {
      const code = (e as AuthError)?.code;
      setError(
        code
          ? `Authentication failed (${code}). Check credentials and Firebase setup.`
          : "Authentication failed. Check credentials and Firebase setup.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function googleLogin() {
    if (!auth || !firebaseReady) {
      setError(
        firebaseConfigError ??
          "Firebase config missing. Fill all NEXT_PUBLIC_FIREBASE_* values.",
      );
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      completeLogin(
        cred.user.displayName || "Learner",
        cred.user.email || "unknown@example.com",
      );
    } catch (e) {
      const code = (e as AuthError)?.code;
      setError(
        code
          ? `Google sign-in failed (${code}). Enable Google provider and authorized domains in Firebase Console.`
          : "Google sign-in failed. Enable Google provider in Firebase Console.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="oscar-grid flex-1">
      <main className="mx-auto grid w-full max-w-6xl gap-5 px-6 py-12 lg:grid-cols-[1fr_1.1fr]">
        <GlassCard className="hidden p-8 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--oscar-border)] bg-white/45 px-3 py-1 text-xs font-semibold text-[color:var(--oscar-muted)] dark:bg-white/10">
            <Sparkles className="h-3.5 w-3.5" />
            Secure Learning Workspace
          </div>
          <h2 className="mt-4 text-3xl font-bold text-[color:var(--oscar-fg)]">
            Welcome back to OSCAR
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-[color:var(--oscar-muted)]">
            Continue your journey with interview practice, guided roadmaps, and
            smart study tools.
          </p>
          <div className="mt-8 space-y-3">
            <div className="rounded-2xl border border-[color:var(--oscar-border)] bg-white/40 p-4 dark:bg-white/8">
              <div className="text-sm font-semibold text-[color:var(--oscar-fg)]">
                Future Firebase Ready
              </div>
              <div className="mt-1 text-xs text-[color:var(--oscar-muted)]">
                This screen is prepared for Google/Firebase sign-in integration.
              </div>
            </div>
            <div className="rounded-2xl border border-[color:var(--oscar-border)] bg-white/40 p-4 dark:bg-white/8">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--oscar-fg)]">
                <ShieldCheck className="h-4 w-4 text-indigo-400" />
                Private and secure local onboarding
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[color:var(--oscar-fg)]">
            Login
          </h1>
          <p className="mt-2 text-sm text-[color:var(--oscar-muted)]">
            Continue to personalize your OSCAR dashboard.
          </p>

          <button
            type="button"
            onClick={() => void googleLogin()}
            disabled={loading}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[color:var(--oscar-border)] bg-white/55 text-sm font-semibold text-[color:var(--oscar-fg)] transition hover:bg-white/75 dark:bg-white/10 dark:hover:bg-white/15"
          >
            <Circle className="h-4 w-4 fill-current" />
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[color:var(--oscar-border)]" />
            <span className="text-xs font-medium text-[color:var(--oscar-muted)]">
              or continue with email
            </span>
            <div className="h-px flex-1 bg-[color:var(--oscar-border)]" />
          </div>

          <div className="space-y-3">
            <div className="inline-flex rounded-2xl border border-[color:var(--oscar-border)] bg-white/40 p-1 dark:bg-white/10">
              <button
                onClick={() => setMode("signin")}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${mode === "signin" ? "bg-white/80 text-slate-900" : "text-[color:var(--oscar-muted)] dark:text-white/60"}`}
              >
                Sign In
              </button>
              <button
                onClick={() => setMode("signup")}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${mode === "signup" ? "bg-white/80 text-slate-900" : "text-[color:var(--oscar-muted)] dark:text-white/60"}`}
              >
                Sign Up
              </button>
            </div>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
            />
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
            />
            {!emailOk && email.length > 0 ? (
              <p className="text-xs text-rose-400">Please enter a valid email.</p>
            ) : null}
            {password.length > 0 && password.length < 6 ? (
              <p className="text-xs text-rose-400">Password must be at least 6 characters.</p>
            ) : null}
            {error ? <p className="text-xs text-rose-400">{error}</p> : null}
          </div>

          <div className="mt-6">
            <Button
              variant="primary"
              size="lg"
              onClick={() => void submit()}
              disabled={!emailOk || password.length < 6 || loading}
            >
              {loading ? "Please wait..." : mode === "signup" ? "Create account" : "Login"}
            </Button>
          </div>
        </GlassCard>
      </main>
    </div>
  );
}

