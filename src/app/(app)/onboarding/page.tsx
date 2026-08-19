"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getInterests,
  getUserInterests,
  setUserInterests,
  updateProfile,
} from "@/lib/db";
import { useAuth } from "@/components/AuthProvider";
import { InterestChip } from "@/components/InterestChip";
import type { Interest } from "@/lib/types";

const MIN_INTERESTS = 3;
const MAX_INTERESTS = 10;

function isValidUsername(value: string) {
  return /^[a-z0-9_]{3,20}$/.test(value);
}

export default function OnboardingPage() {
  const { user, profile, refresh } = useAuth();
  const router = useRouter();

  const [catalog, setCatalog] = useState<Interest[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [isCreator, setIsCreator] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [interests, mine] = await Promise.all([
        getInterests(),
        getUserInterests(user.id),
      ]);
      setCatalog(interests);
      setSelected(mine.map((i) => i.id));
      setDisplayName(profile?.display_name ?? "");
      setUsername(profile?.username ?? "");
      setIsCreator(profile?.is_creator ?? false);
      setReady(true);
    })();
  }, [user, profile]);

  const groups = useMemo(() => {
    const map = new Map<string, Interest[]>();
    for (const interest of catalog) {
      const key = interest.category ?? "Other";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(interest);
    }
    return Array.from(map.entries()).map(([category, items]) => ({ category, items }));
  }, [catalog]);

  function toggle(id: number) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_INTERESTS) return prev;
      return [...prev, id];
    });
  }

  async function save() {
    if (!user) return;
    const name = displayName.trim();
    const uname = username.trim();
    setError(null);

    if (!name) {
      setError("Please enter a display name.");
      return;
    }
    if (!isValidUsername(uname)) {
      setError(
        "Username must be 3–20 characters using lowercase letters, numbers and underscores only."
      );
      return;
    }
    if (selected.length < MIN_INTERESTS) {
      setError(`Pick at least ${MIN_INTERESTS} interests (you have ${selected.length}).`);
      return;
    }

    setSaving(true);
    const { error: profileError } = await updateProfile(user.id, {
      display_name: name,
      username: uname,
      is_creator: isCreator,
      onboarding_completed: true,
    });
    if (profileError) {
      setError(profileError);
      setSaving(false);
      return;
    }
    const { error: interestError } = await setUserInterests(user.id, selected);
    if (interestError) {
      setError(interestError);
      setSaving(false);
      return;
    }
    await refresh();
    router.push("/home");
  }

  if (!ready) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
          Build your Interest DNA
        </h1>
        <p className="mt-2 text-slate-600">
          Pick {MIN_INTERESTS}–{MAX_INTERESTS} interests. We&apos;ll rank everything you see
          against them.
        </p>
      </div>

      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-400">
            Your profile
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Display name
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ada Lovelace"
                className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Username
              <div className="flex items-center rounded-lg border border-slate-300 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200">
                <span className="pl-3 text-slate-400">@</span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="ada_codes"
                  className="w-full rounded-lg px-2 py-2 outline-none"
                />
              </div>
              <span className="text-xs text-slate-400">
                {isValidUsername(username.trim()) ? "Looks good" : "3–20 chars: a–z, 0–9, _"}
              </span>
            </label>
          </div>

          <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <span>
              <span className="block font-semibold text-slate-800">I&apos;m a creator</span>
              <span className="text-sm text-slate-500">
                Publish posts with interest tags and get discovered.
              </span>
            </span>
            <input
              type="checkbox"
              checked={isCreator}
              onChange={(e) => setIsCreator(e.target.checked)}
              className="h-5 w-5 accent-brand-600"
            />
          </label>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400">
              Your interests
            </h2>
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                selected.length >= MIN_INTERESTS
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
              }`}
            >
              {selected.length}/{MAX_INTERESTS} selected
            </span>
          </div>

          <div className="space-y-5">
            {groups.map((group) => (
              <div key={group.category}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {group.category}
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((interest) => (
                    <InterestChip
                      key={interest.id}
                      interest={interest}
                      selected={selected.includes(interest.id)}
                      onClick={() => toggle(interest.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {error && (
          <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
        )}

        <button
          onClick={save}
          disabled={saving}
          className="w-full rounded-xl bg-brand-600 py-3 text-base font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save profile & start discovering →"}
        </button>
      </div>
    </div>
  );
}
