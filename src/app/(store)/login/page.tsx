"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, User, ArrowRight, KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");

    const supabase = createClient();

    try {
      if (mode === "signup") {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (signUpErr) throw signUpErr;

        if (data.session) {
          router.push("/account");
          router.refresh();
        } else {
          setInfo("Account created! Please check your email to confirm (or sign in now if confirmation is disabled).");
          setMode("signin");
        }
      } else if (mode === "reset") {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/login`,
        });
        if (resetErr) throw resetErr;
        setInfo("Password reset link sent to your email address.");
      } else {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;

        if (data.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", data.user.id)
            .single();

          const isStaff = profile && ["admin", "staff"].includes(profile.role);

          if (redirectParam && redirectParam.startsWith("/")) {
            router.push(redirectParam);
          } else if (isStaff) {
            router.push("/admin");
          } else {
            router.push("/account");
          }
          router.refresh();
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-3xl border border-gold/30 bg-white p-8 shadow-card">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-dark">Sudharsan Fancy Store</p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-purple-deep">
            {mode === "signup" ? "Create Customer Account" : mode === "reset" ? "Reset Password" : "Welcome Back"}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {mode === "signup"
              ? "Track orders, save delivery addresses & manage your wishlist."
              : mode === "reset"
              ? "Enter your email to receive a reset link."
              : "Sign in to your Customer, Staff, or Admin account."}
          </p>
        </div>

        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</div>}
        {info && <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">{info}</div>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input required type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-purple-deep" />
            </div>
          )}

          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input required type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-purple-deep" />
          </div>

          {mode !== "reset" && (
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input required type="password" minLength={6} placeholder="Password (min. 6 characters)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-purple-deep" />
            </div>
          )}

          <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-deep py-3 text-sm font-bold text-gold-light shadow-md transition hover:bg-purple-royal disabled:opacity-50">
            {loading ? "Please wait..." : mode === "signup" ? "Create Account" : mode === "reset" ? "Send Reset Link" : "Sign In"}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-center text-xs">
          {mode === "signin" && (
            <>
              <button type="button" onClick={() => { setMode("signup"); setError(""); setInfo(""); }} className="block w-full font-semibold text-purple-royal hover:underline">
                New to Sudharsan Fancy Store? Create Account
              </button>
              <button type="button" onClick={() => { setMode("reset"); setError(""); setInfo(""); }} className="inline-flex items-center gap-1 text-slate-500 hover:text-purple-deep">
                <KeyRound size={12} /> Forgot password?
              </button>
            </>
          )}
          {mode !== "signin" && (
            <button type="button" onClick={() => { setMode("signin"); setError(""); setInfo(""); }} className="block w-full font-semibold text-purple-royal hover:underline">
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-slate-500">Loading sign in...</div>}>
      <LoginForm />
    </Suspense>
  );
}
