"use client";

import { useActionState } from "react";
import { signIn, type AuthState } from "@/app/auth/actions";

export function SignInForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    signIn,
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-4 w-full max-w-sm">
      <input
        name="email"
        type="email"
        placeholder="Email"
        required
        className="border rounded px-3 py-2"
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        required
        className="border rounded px-3 py-2"
      />
      {state?.error && (
        <p className="text-red-500 text-sm">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="bg-blue-600 text-white rounded px-3 py-2 disabled:opacity-50"
      >
        {pending ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
