"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  getFeedPosts,
  getFollowingFeedPosts,
  getRecommendedCreators,
  getUserInterests,
} from "@/lib/db";
import { useAuth } from "@/components/AuthProvider";
import { PostCard } from "@/components/PostCard";
import { CreatorCard } from "@/components/CreatorCard";
import { InterestChip } from "@/components/InterestChip";
import type { CreatorSummary, Interest, PostWithMeta } from "@/lib/types";

type Tab = "forYou" | "following";

export default function HomePage() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("forYou");
  const [feed, setFeed] = useState<PostWithMeta[]>([]);
  const [followingFeed, setFollowingFeed] = useState<PostWithMeta[]>([]);
  const [creators, setCreators] = useState<CreatorSummary[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [feedPosts, followingPosts, recs, mine] = await Promise.all([
      getFeedPosts(user.id),
      getFollowingFeedPosts(user.id),
      getRecommendedCreators(user.id),
      getUserInterests(user.id),
    ]);
    setFeed(feedPosts);
    setFollowingFeed(followingPosts);
    setCreators(recs);
    setInterests(mine);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        <span className="ml-3">Loading your feed…</span>
      </div>
    );
  }

  if (interests.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <div className="mb-4 text-5xl">🧬</div>
        <h1 className="text-2xl font-bold text-slate-900">
          Let&apos;s personalize your feed
        </h1>
        <p className="mt-2 text-slate-600">
          Choose interests to discover relevant posts and creators.
        </p>
        <Link
          href="/onboarding"
          className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          Choose interests
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-900">
            Hey, {profile?.display_name ?? "there"} 👋
          </h1>
          <p className="mt-1 text-slate-500">
            Here&apos;s what matches your Interest DNA right now.
          </p>
        </div>

        <div className="mb-6 flex gap-1 border-b border-slate-200">
          <TabButton active={tab === "forYou"} onClick={() => setTab("forYou")}>
            For You
          </TabButton>
          <TabButton
            active={tab === "following"}
            onClick={() => setTab("following")}
          >
            Following{followingFeed.length > 0 ? ` (${followingFeed.length})` : ""}
          </TabButton>
        </div>

        {tab === "forYou" ? (
          <>
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400">
                  Your interests
                </h2>
                <Link
                  href="/onboarding"
                  className="text-sm font-semibold text-brand-700 hover:underline"
                >
                  Edit
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {interests.map((interest) => (
                  <InterestChip key={interest.id} interest={interest} />
                ))}
              </div>
            </div>

            <h2 className="mb-4 text-lg font-bold text-slate-900">For You</h2>

            {feed.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-2xl">🔍</p>
                <p className="mt-2 font-semibold text-slate-700">No posts match yet</p>
                <p className="mt-1 text-sm text-slate-500">
                  Try adding more interests, or be the first creator to post about
                  something you love.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link
                    href="/onboarding"
                    className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Edit interests
                  </Link>
                  {profile?.is_creator && (
                    <Link
                      href="/create"
                      className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Create a post
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {feed.map((post) => (
                  <div key={post.id} className="animate-fade-in">
                    <PostCard post={post} />
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="mb-4 text-lg font-bold text-slate-900">Following</h2>
            {followingFeed.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-2xl">👀</p>
                <p className="mt-2 font-semibold text-slate-700">
                  Nothing from creators you follow yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Follow creators and their latest posts will show up here, newest
                  first.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link
                    href="/search"
                    className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Discover creators
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {followingFeed.map((post) => (
                  <div key={post.id} className="animate-fade-in">
                    <PostCard post={post} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <aside className="lg:pt-[72px]">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Recommended creators
        </h2>
        {creators.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            Follow creators and they&apos;ll show up here.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {creators.map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px rounded-t-lg border-b-2 px-4 py-2 text-sm font-semibold transition ${
        active
          ? "border-brand-600 text-brand-700"
          : "border-transparent text-slate-500 hover:text-slate-800"
      }`}
    >
      {children}
    </button>
  );
}
