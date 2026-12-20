"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api-client";
import { Field } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Username aur password dono zaroori hain.");
      return;
    }
    setBusy(true);
    try {
      await login(username.trim(), password);
      // Honour ?next= only for private in-app paths; default /dashboard.
      const next = new URLSearchParams(window.location.search).get("next");
      const target =
        next &&
        next.startsWith("/") &&
        !next.startsWith("//") &&
        next !== "/" &&
        next !== "/login" &&
        next !== "/portfolio"
          ? next
          : "/dashboard";
      router.push(target);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Dobara koshish karein.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center">
      <div className="mb-6 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-sky-400 text-xl font-black text-white shadow-lg shadow-blue-900/50">
          1122
        </span>
        <h1 className="mt-4 text-2xl font-bold text-white">Rescue Workspace 1122</h1>
        <p className="mt-1 text-sm text-slate-400">Minchinabad • EMT &amp; Community Instructor</p>
      </div>

      <form onSubmit={handleSubmit} className="card-pad space-y-4">
        <h2 className="text-lg font-bold text-white">Login</h2>
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300" role="alert">
            {error}
          </div>
        )}
        <Field label="Username">
          <input
            type="text"
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            placeholder="Apna username likhein"
            required
          />
        </Field>
        <Field label="Password">
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="Password"
            required
          />
        </Field>
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? "Logging in…" : "Login"}
        </button>
        <p className="text-center text-xs text-slate-500">
          Sirf Wasi ka account — apna kaam safe aur private rakhein.
        </p>
      </form>

      <a
        href="/"
        className="card-pad mt-4 block text-center transition hover:border-[#ff512f]/50"
      >
        <span className="block text-sm font-bold text-white">
          Waseem Akram — Public Website
        </span>
        <span className="mt-1 block text-sm text-slate-400">
          Website banwani hai? Pehle free demo dekho, pasand aaye to order karo →
        </span>
      </a>
    </div>
  );
}
