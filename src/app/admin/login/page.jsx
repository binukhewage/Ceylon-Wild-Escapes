"use client";
import { useActionState } from "react";
import Image from "next/image";
import { Lock, Mail, ArrowRight } from "lucide-react";
import { login } from "../actions";
import logo from "../../../../public/images/cwc.png";

const inputCls =
  "w-full rounded-lg bg-[#0d100e] border border-white/10 pl-10 pr-3 py-2.5 text-sm text-white placeholder-neutral-600 transition focus:outline-none focus:border-[#4a7c59] focus:ring-2 focus:ring-[#4a7c59]/25";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, null);
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#0a0c0b] px-4 py-10 overflow-hidden">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4a7c59]/15 blur-3xl" />
      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <Image src={logo} alt="Ceylon Wild Escapes" width={112} height={112} className="mx-auto w-24 h-24 sm:w-28 sm:h-28" priority />
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-white">Admin sign in</h1>
          <p className="mt-1 text-sm text-neutral-400">Manage the Ceylon Wild Escapes website</p>
        </div>
        <form action={formAction} className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#111513]/90 backdrop-blur p-6 shadow-2xl shadow-black/50">
          <label className="block">
            <span className="block text-[13px] font-medium text-neutral-300 mb-1.5">Email</span>
            <span className="relative block">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input name="email" type="email" required autoComplete="username" placeholder="you@example.com" className={inputCls} />
            </span>
          </label>
          <label className="block">
            <span className="block text-[13px] font-medium text-neutral-300 mb-1.5">Password</span>
            <span className="relative block">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input name="password" type="password" required autoComplete="current-password" placeholder="••••••••" className={inputCls} />
            </span>
          </label>
          {state?.error && (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {state.error}
            </p>
          )}
          <button
            disabled={pending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#4a7c59] hover:bg-[#5d8c6d] py-2.5 text-sm font-medium text-white transition disabled:opacity-50"
          >
            {pending ? "Signing in…" : "Sign in"} {!pending && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-neutral-600">
          <a href="/" className="hover:text-neutral-400">
            ← Back to website
          </a>
        </p>
      </div>
    </div>
  );
}
