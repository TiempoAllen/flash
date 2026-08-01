"use client";

import { useState, useEffect, FormEvent } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  MailCheck,
  CheckCircle2,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRecovery, setIsRecovery] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  const passwordsMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  useEffect(() => {
    // The recovery link Supabase emails lands here with `#type=recovery` in
    // the hash; the client auto-exchanges it for a session on load. Checking
    // the hash directly avoids a race with the async PASSWORD_RECOVERY event
    // below firing after this effect's first render.
    if (globalThis.location?.hash?.includes("type=recovery")) {
      setIsRecovery(true);
      // Clear the token fragment from the address bar once read.
      router.replace("/forgot-password");
    }

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === "PASSWORD_RECOVERY") setIsRecovery(true);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [router]);

  const handleResetRequest = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${globalThis.location?.origin ?? ""}/forgot-password`,
    });

    if (error) setError(error.message);
    else setRequestSent(true);

    setLoading(false);
  };

  const handleUpdatePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setPasswordUpdated(true);
    // The recovery link leaves the user signed in; sign out so they log back
    // in with the new password rather than carrying over a stale session.
    await supabase.auth.signOut();
    setTimeout(() => router.push("/login"), 2000);
  };

  const heading = isRecovery
    ? passwordUpdated
      ? "Password updated"
      : "Set a new password"
    : requestSent
    ? "Check your email"
    : "Reset your password";

  const subheading = isRecovery
    ? passwordUpdated
      ? "Redirecting you to sign in..."
      : "Choose a strong new password for your account"
    : requestSent
    ? "One more step to get back in"
    : "We'll email you a link to reset it";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Ambient background decoration */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-white/[0.06] blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-white/[0.03] blur-[100px]"
      />

      <div className="relative z-10 w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-lg">
            <Zap className="h-6 w-6 text-black" fill="currentColor" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subheading}</p>
        </div>

        {/* Request sent success */}
        {!isRecovery && requestSent ? (
          <div className="rounded-2xl border border-zinc-800 bg-white/[0.03] p-6 text-center shadow-xl backdrop-blur-sm sm:p-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
              <MailCheck className="h-6 w-6" />
            </div>
            <p className="text-sm text-muted-foreground">
              We sent a password reset link to{" "}
              <span className="font-medium text-foreground">{email}</span>.
              Open it to choose a new password.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block text-sm font-medium text-white transition-colors hover:underline"
            >
              Back to login
            </Link>
          </div>
        ) : isRecovery && passwordUpdated ? (
          /* Password updated success */
          <div className="rounded-2xl border border-zinc-800 bg-white/[0.03] p-6 text-center shadow-xl backdrop-blur-sm sm:p-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your password has been updated.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block text-sm font-medium text-white transition-colors hover:underline"
            >
              Continue to login
            </Link>
          </div>
        ) : (
          <>
            <form
              onSubmit={isRecovery ? handleUpdatePassword : handleResetRequest}
              className="rounded-2xl border border-zinc-800 bg-white/[0.03] p-6 shadow-xl backdrop-blur-sm sm:p-8"
            >
              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="mb-5 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {isRecovery ? (
                <>
                  {/* New password */}
                  <div className="mb-4 space-y-1.5">
                    <label htmlFor="newPassword" className="text-sm font-medium">
                      New password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="newPassword"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Enter a new password"
                        className="h-10 pl-9 pr-10 border-zinc-800 focus-visible:border-zinc-600 focus-visible:ring-0"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        aria-pressed={showPassword}
                        className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Confirm new password */}
                  <div className="mb-5 space-y-1.5">
                    <label
                      htmlFor="confirmPassword"
                      className="text-sm font-medium"
                    >
                      Confirm new password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        type={showConfirm ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Re-enter your new password"
                        aria-invalid={passwordsMismatch}
                        className="h-10 pl-9 pr-10 border-zinc-800 focus-visible:border-zinc-600 focus-visible:ring-0"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label={
                          showConfirm ? "Hide password" : "Show password"
                        }
                        aria-pressed={showConfirm}
                        className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {showConfirm ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {passwordsMismatch && (
                      <p className="text-xs text-destructive">
                        Passwords do not match.
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={loading || passwordsMismatch}
                    className="h-10 w-full bg-white text-black shadow-lg transition-colors hover:bg-gray-200"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      "Update password"
                    )}
                  </Button>
                </>
              ) : (
                <>
                  {/* Email */}
                  <div className="mb-5 space-y-1.5">
                    <label htmlFor="email" className="text-sm font-medium">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        className="h-10 pl-9 border-zinc-800 focus-visible:border-zinc-600 focus-visible:ring-0"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-10 w-full bg-white text-black shadow-lg transition-colors hover:bg-gray-200"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      "Send reset link"
                    )}
                  </Button>
                </>
              )}
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              <Link
                href="/login"
                className="font-medium text-white transition-colors hover:underline"
              >
                Back to login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
