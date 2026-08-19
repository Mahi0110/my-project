"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getFollowerCount,
  getFollowingCount,
  getPostsByCreator,
  getSavedPosts,
} from "@/lib/db";
import { useAuth } from "@/components/AuthProvider";
import { Avatar } from "@/components/Avatar";
import { PostCard } from "@/components/PostCard";
import { resetDemoData } from "@/lib/demo-db";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { PostWithMeta } from "@/lib/types";

export default function ProfilePage() {
  const { user, profile, signOut } = useAuth();
  const router = useRouter();
  const [saved, setSaved] = useState<PostWithMeta[]>([]);
  const [mine, setMine] = useState<PostWithMeta[]>([]);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const [savedPosts, myPosts, f1, f2] = await Promise.all([
      getSavedPosts(user.id),
      getPostsByCreator(user.id),
      getFollowerCount(user.id),
      getFollowingCount(user.id),
    ]);
    setSaved(savedPosts);
    setMine(myPosts);
    setFollowers(f1);
    setFollowing(f2);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleResetDemo() {
    resetDemoData();
    await signOut();
    router.replace("/");
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <Avatar profile={profile} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900">{profile.display_name}</h1>
            {profile.is_creator && (
              <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-brand-200">
                Creator
              </span>
            )}
          </div>
          <p className="text-slate-500">@{profile.username}</p>
          {profile.bio && <p className="mt-2 text-slate-700">{profile.bio}</p>}
          <p className="mt-2 text-sm text-slate-400">
            {followers} follower{followers === 1 ? "" : "s"} · {following} following
          </p>
        </div>
        <Link
          href="/onboarding"
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Edit profile
        </Link>
      </div>

      {profile.is_creator && (
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Your posts</h2>
            <Link href="/create" className="text-sm font-semibold text-brand-700 hover:underline">
              + New post
            </Link>
          </div>
          {loading ? (
            <Skeleton />
          ) : mine.length === 0 ? (
            <Empty text="You haven't published anything yet." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {mine.map((post) => (
                <PostCard key={post.id} post={post} showScore={false} />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Saved posts</h2>
        {loading ? (
          <Skeleton />
        ) : saved.length === 0 ? (
          <Empty text="Posts you save will live here." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {saved.map((post) => (
              <PostCard key={post.id} post={post} showScore={false} />
            ))}
          </div>
        )}
      </section>

      {!isSupabaseConfigured && (
        <section className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="font-semibold text-amber-900">Running in demo mode</p>
          <p className="mt-1 text-sm text-amber-800">
            Everything is stored in your browser right now. Add your Supabase
            credentials to <code className="font-mono">.env.local</code> to use a
            real backend.
          </p>
          <button
            onClick={handleResetDemo}
            className="mt-3 rounded-full border border-amber-300 bg-white px-4 py-1.5 text-sm font-semibold text-amber-800 hover:bg-amber-100"
          >
            Reset demo data
          </button>
        </section>
      )}
    </div>
  );
}

function Skeleton() {
  return <div className="h-40 animate-pulse rounded-2xl bg-slate-200/60" />;
}

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
      {text}
    </p>
  );
}
