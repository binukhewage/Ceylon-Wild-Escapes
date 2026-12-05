"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, null);
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form action={formAction} className="w-full max-w-sm space-y-4 rounded-lg border border-neutral-800 bg-neutral-950 p-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Ceylon Wild Escapes</h1>
          <p className="text-sm text-neutral-400">Sign in to manage the website</p>
        </div>
        <label className="block">
          <span className="block text-sm mb-1 text-neutral-300">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="username"
            className="w-full rounded-md bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
          />
        </label>
        <label className="block">
          <span className="block text-sm mb-1 text-neutral-300">Password</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-md bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
          />
        </label>
        {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
        <button
          disabled={pending}
          className="w-full rounded-md bg-emerald-600 hover:bg-emerald-500 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
