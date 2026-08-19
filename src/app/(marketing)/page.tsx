"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

const STEPS = [
  {
    title: "Pick your interests",
    body: "Choose 3–10 interests to build your Interest DNA — the explicit signal that powers your feed from day one.",
    icon: "🎯",
  },
  {
    title: "Get a relevant feed",
    body: "Posts and creators rank by how many of your interests they match. No algorithms guessing who you are.",
    icon: "⚡",
  },
  {
    title: "Follow & save",
    body: "Follow small creators and save posts you love. Every action sharpens what you discover next.",
    icon: "💜",
  },
];

const FEATURES = [
  { title: "Interest DNA", body: "Explicit interests, not hidden tracking." },
  { title: "Creator profiles", body: "Small creators reach people who actually care." },
  { title: "Interest-tagged posts", body: "Every post tagged with what it's about." },
  { title: "Discovery feed", body: "Ranked by interest match, then recency." },
];

export default function LandingPage() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-xl font-black text-white">
            I
          </span>
          <span className="text-xl font-bold text-slate-900">InterestMatch</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Get started
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <section className="relative py-16 text-center sm:py-24">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-300/40 blur-3xl" />
            <div className="absolute left-1/4 top-24 h-56 w-56 rounded-full bg-fuchsia-300/30 blur-3xl" />
            <div className="absolute right-1/4 top-16 h-56 w-56 rounded-full bg-sky-300/30 blur-3xl" />
          </div>

          <p className="mb-4 inline-block rounded-full bg-brand-100 px-4 py-1 text-sm font-semibold text-brand-700 ring-1 ring-brand-200">
            Pinterest, but for interests — not images
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-6xl">
            Discover what you&apos;re actually{" "}
            <span className="bg-gradient-to-r from-brand-600 to-fuchsia-600 bg-clip-text text-transparent">
              into
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            InterestMatch helps you discover interests, creators, posts and
            communities that genuinely match you — and helps small creators get
            seen by people who love what they make.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {user ? (
              <Link
                href="/home"
                className="rounded-full bg-brand-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700"
              >
                Open your feed →
              </Link>
            ) : (
              <Link
                href="/signup"
                className="rounded-full bg-brand-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700"
              >
                Create your Interest DNA
              </Link>
            )}
            <Link
              href="/login"
              className="rounded-full border border-slate-300 bg-white px-8 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50"
            >
              Log in
            </Link>
          </div>
          {!loading && (
            <p className="mt-4 text-xs text-slate-400">
              Free to try · No credit card · Your interests stay yours
            </p>
          )}
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-2">
                <span className="text-2xl">{step.icon}</span>
                <span className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Step {i + 1}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {step.body}
              </p>
            </div>
          ))}
        </section>

        <section className="py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900">
            Everything a discovery product needs — nothing it doesn&apos;t
          </h2>
          <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  ✓
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{f.title}</p>
                  <p className="text-sm text-slate-600">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-400">
        InterestMatch — the MVP. Built with Next.js + Supabase.
      </footer>
    </div>
  );
}
