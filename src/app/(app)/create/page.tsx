"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createPost, getInterests, updateProfile } from "@/lib/db";
import { useAuth } from "@/components/AuthProvider";
import { InterestChip } from "@/components/InterestChip";
import type { Interest } from "@/lib/types";

const MAX_TAGS = 10;

export default function CreatePage() {
  const { user, profile, refresh } = useAuth();
  const router = useRouter();

  const [catalog, setCatalog] = useState<Interest[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [enabling, setEnabling] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getInterests().then(setCatalog);
  }, []);

  async function enableCreator() {
    if (!user) return;
    setEnabling(true);
    await updateProfile(user.id, { is_creator: true });
    await refresh();
    setEnabling(false);
  }

  async function publish() {
    if (!user || !profile) return;
    if (!profile.is_creator) return;
    setError(null);
    if (!title.trim()) {
      setError("Give your post a title.");
      return;
    }
    if (selected.length === 0) {
      setError("Tag at least one interest so the right people can find it.");
      return;
    }
    setPublishing(true);
    const res = await createPost({
      authorId: user.id,
      title,
      content,
      interestIds: selected,
    });
    if (res.error) {
      setError(res.error);
      setPublishing(false);
      return;
    }
    router.push(`/posts/${res.postId}`);
  }

  function toggle(id: number) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_TAGS) return prev;
      return [...prev, id];
    });
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!profile.is_creator) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <div className="mb-4 text-5xl">✍️</div>
        <h1 className="text-2xl font-bold text-slate-900">Publish as a creator</h1>
        <p className="mt-2 text-slate-600">
          Turn on creator mode to publish posts with interest tags and get
          discovered by people who care about what you make.
        </p>
        <button
          onClick={enableCreator}
          disabled={enabling}
          className="mt-6 rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {enabling ? "Enabling…" : "Become a creator"}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-black text-slate-900">Create a post</h1>
      <p className="mt-1 text-slate-500">
        Tag it with the interests your post is about — it&apos;ll rank in the
        feeds of people who share them.
      </p>

      <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What did you make or learn?"
            className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Content
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            placeholder="Tell the story — what, how, and why…"
            className="resize-y rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Interest tags</span>
            <span className="text-xs font-semibold text-slate-400">
              {selected.length}/{MAX_TAGS}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {catalog.map((interest) => (
              <InterestChip
                key={interest.id}
                interest={interest}
                selected={selected.includes(interest.id)}
                onClick={() => toggle(interest.id)}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
        )}

        <button
          onClick={publish}
          disabled={publishing}
          className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {publishing ? "Publishing…" : "Publish"}
        </button>
      </div>
    </div>
  );
}
