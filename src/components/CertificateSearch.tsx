"use client";

import { useState } from "react";

type Result =
  | { found: true; name: string; institute: string; token: string }
  | { found: false; reason: "not_found" | "multiple" | "invalid" };

export default function CertificateSearch() {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/certificates/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = (await res.json().catch(() => ({}))) as Result & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Search failed. Please try again.");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <form
        onSubmit={search}
        className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur sm:p-8"
      >
        <label htmlFor="cert-query" className="block text-sm font-bold text-white">
          CNIC / Phone / Full Name / Email
        </label>
        <p className="mt-1 text-sm text-[#c9ada6]">
          Apna CNIC number, mobile number, poora naam ya email likhein — sirf aap
          ka apna certificate milega.
        </p>
        <input
          id="cert-query"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. 31105-XXXXXXX-X"
          autoComplete="off"
          className="mt-4 w-full rounded-2xl border border-white/15 bg-[#180c12]/70 px-4 py-3 text-base text-white placeholder:text-[#8a6f68] focus:border-[#ff512f] focus:outline-none"
        />
        <button type="submit" disabled={busy || query.trim().length < 3} className="btn-primary mt-4 w-full text-base disabled:opacity-50">
          {busy ? "Searching…" : "Search Certificate"}
        </button>
        <p className="mt-3 text-center text-xs text-[#ab8f88]">
          Privacy: certificates public nahi hain. Sirf exact match par hi aap ka
          certificate download hoga.
        </p>
      </form>

      {error && (
        <p className="mt-4 rounded-2xl border border-red-400/40 bg-red-400/10 p-4 text-sm text-red-200">
          {error}
        </p>
      )}

      {result && !result.found && (
        <p className="mt-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-100">
          {result.reason === "multiple"
            ? "Is naam / number par aik se zyada record hai. Baraye meharbani apna CNIC number likh kar search karein."
            : "Certificate nahi mila. CNIC number dobara check karke likhein, ya Rescue 1122 Minchinabad se rabta karein."}
        </p>
      )}

      {result && result.found && (
        <div className="mt-4 rounded-3xl border border-emerald-400/40 bg-emerald-400/10 p-6 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">
            Certificate Found
          </p>
          <h2 className="mt-2 text-2xl font-black text-white">{result.name}</h2>
          <p className="mt-1 text-sm text-[#e7d5cf]">{result.institute}</p>
          <p className="mt-1 text-sm text-[#c9ada6]">
            CPR Training Certificate — Rescue 1122 Minchinabad
          </p>
          <a
            href={`/api/certificates/download?token=${encodeURIComponent(result.token)}`}
            className="btn-primary mt-5 inline-flex text-base"
          >
            Download Certificate (PDF)
          </a>
          <p className="mt-3 text-xs text-[#ab8f88]">
            Download link 10 minute ke liye hai. Expire ho jaye to dobara search karein.
          </p>
        </div>
      )}
    </div>
  );
}
