"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { getCreator } from "@/lib/db";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { PostCard } from "@/components/PostCard";
import { InterestChip } from "@/components/InterestChip";
import type { CreatorSummary, Interest } from "@/lib/types";

export default function CreatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [creator, setCreator] = useState<CreatorSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getCreator(id)
      .then((c) => setCreator(c))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Creator not found</h1>
        <Link href="/home" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
          ← Back to your feed
        </Link>
      </div>
    );
  }

  const topics: Interest[] = [];
  const seen = new Set<number>();
  for (const post of creator.posts ?? []) {
    for (const interest of post.interests) {
      if (!seen.has(interest.id)) {
        seen.add(interest.id);
        topics.push(interest);
      }
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/home" className="text-sm font-semibold text-slate-500 hover:text-slate-800">
        ← Back
      </Link>

      <div className="mt-4 flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <Avatar profile={creator} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900">{creator.display_name}</h1>
            {creator.is_creator && (
              <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-brand-200">
                Creator
              </span>
            )}
          </div>
          <p className="text-slate-500">@{creator.username}</p>
          {creator.bio && <p className="mt-2 text-slate-700">{creator.bio}</p>}
          <p className="mt-2 text-sm text-slate-400">
            {creator.followers ?? 0} follower{(creator.followers ?? 0) === 1 ? "" : "s"} ·{" "}
            {creator.following ?? 0} following
          </p>
        </div>
        <FollowButton targetUserId={creator.id} />
      </div>

      {topics.length > 0 && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-400">
            Posts about
          </p>
          <div className="flex flex-wrap gap-2">
            {topics.map((interest) => (
              <InterestChip key={interest.id} interest={interest} />
            ))}
          </div>
        </div>
      )}

      <h2 className="mb-4 mt-8 text-lg font-bold text-slate-900">
        Posts ({creator.posts?.length ?? 0})
      </h2>
      {(creator.posts ?? []).length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          No posts yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {creator.posts!.map((post) => (
            <PostCard key={post.id} post={post} showScore={false} />
          ))}
        </div>
      )}
    </div>
  );
}
