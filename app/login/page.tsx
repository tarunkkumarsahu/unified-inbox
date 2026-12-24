"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Inbox, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError) throw signUpError;

        if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setNotice("Account created. Check your email for the confirmation link, then sign in.");
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
        router.replace("/");
        router.refresh();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090e17] px-5 py-12 text-slate-100">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 flex items-center justify-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-600 shadow-lg shadow-indigo-950/50">
            <Inbox size={23} />
          </div>
          <div>
            <div className="text-xl font-bold tracking-tight">unified<span className="text-violet-400">.</span></div>
            <div className="text-[9px] font-bold tracking-[0.2em] text-slate-500">COMMUNICATION HUB</div>
          </div>
        </div>

        <section className="rounded-2xl border border-white/10 bg-[#101827] p-7 shadow-2xl shadow-black/30 sm:p-8">
          <div className="mb-7">
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
              {mode === "login" ? "Welcome back" : "Create your workspace"}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {mode === "login" ? "Sign in to Unified" : "Create your account"}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {mode === "login"
                ? "Access your unified communication workspace."
                : "One secure account for your connected communication channels."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-xs font-medium text-slate-300">Email address</span>
              <span className="flex h-11 items-center gap-3 rounded-lg border border-white/10 bg-[#0b1220] px-3 focus-within:border-violet-400/60">
                <Mail size={16} className="text-slate-500" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium text-slate-300">Password</span>
              <span className="flex h-11 items-center gap-3 rounded-lg border border-white/10 bg-[#0b1220] px-3 focus-within:border-violet-400/60">
                <LockKeyhole size={16} className="text-slate-500" />
                <input
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  minLength={8}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
                />
              </span>
            </label>

            {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs leading-5 text-rose-300">{error}</p>}
            {notice && <p role="status" className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs leading-5 text-emerald-300">{notice}</p>}

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <LoaderCircle size={17} className="animate-spin" /> : null}
              {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[10px] text-slate-600">
            <span className="h-px flex-1 bg-white/10" />
            OR
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <p className="text-center text-xs text-slate-400">
            {mode === "login" ? "New to Unified?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setError("");
                setNotice("");
              }}
              className="font-semibold text-violet-300 hover:text-violet-200"
            >
              {mode === "login" ? "Create an account" : "Sign in instead"}
            </button>
          </p>
        </section>

        <div className="mt-5 flex items-center justify-center gap-2 text-[10px] text-slate-500">
          <ShieldCheck size={13} className="text-emerald-400" />
          Your workspace is protected by Supabase authentication and database policies.
        </div>
      </div>
    </main>
  );
}
