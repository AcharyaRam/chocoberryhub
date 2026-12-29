"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-vanilla/60 px-4 py-12 text-chocolate">
      <div className="w-full max-w-md rounded-3xl border border-chocolate/15 bg-cream p-8 shadow-xl">
        <div className="mb-6 text-center">
          <span className="inline-block rounded-full bg-pink px-3.5 py-1 text-xs font-extrabold tracking-wider text-berry uppercase">
            ChocoBerry Hub
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-chocolate">
            Admin Studio Sign In
          </h1>
          <p className="mt-1 text-sm text-chocolate/70">
            Sign in to manage desserts, chocolates, pricing, extras, and store settings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-bold tracking-wide text-chocolate/80 uppercase">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@chocoberryhub.com"
              className="mt-1.5 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-4 py-3 text-sm font-medium text-chocolate outline-none focus:border-berry focus:ring-2 focus:ring-berry/20"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold tracking-wide text-chocolate/80 uppercase">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1.5 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-4 py-3 text-sm font-medium text-chocolate outline-none focus:border-berry focus:ring-2 focus:ring-berry/20"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-berry/10 px-4 py-2.5 text-sm font-semibold text-berry">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full cursor-pointer rounded-full bg-berry px-6 py-3 text-sm font-bold text-cream shadow-sm transition hover:bg-berry-deep disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 border-t border-chocolate/10 pt-4 text-center">
          <Link href="/" className="text-xs font-bold text-chocolate/70 hover:text-berry hover:underline">
            ← Back to ChocoBerry Hub storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
