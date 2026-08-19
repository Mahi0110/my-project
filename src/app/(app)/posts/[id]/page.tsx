"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { getPost } from "@/lib/db";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { SaveButton } from "@/components/SaveButton";
import { InterestChip } from "@/components/InterestChip";
import type { PostWithMeta } from "@/lib/types";

export default function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const postId = Number(id);
  const [post, setPost] = useState<PostWithMeta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getPost(postId)
      .then((p) => setPost(p))
      .finally(() => setLoading(false));
  }, [postId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Post not found</h1>
        <Link href="/home" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
          ← Back to your feed
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-2xl">
      <Link href="/home" className="text-sm font-semibold text-slate-500 hover:text-slate-800">
        ← Back
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href={`/creators/${post.author.id}`}>
            <Avatar profile={post.author} />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              href={`/creators/${post.author.id}`}
              className="font-semibold text-slate-900 hover:text-brand-700"
            >
              {post.author.display_name}
            </Link>
            <p className="text-sm text-slate-500">@{post.author.username}</p>
          </div>
          <FollowButton targetUserId={post.author.id} size="sm" />
        </div>

        <h1 className="mt-6 text-2xl font-black leading-snug text-slate-900 sm:text-3xl">
          {post.title}
        </h1>

        {post.content && (
          <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-700">
            {post.content}
          </p>
        )}

        {post.interests.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {post.interests.map((interest) => (
              <InterestChip key={interest.id} interest={interest} />
            ))}
          </div>
        )}

        <div className="mt-8 flex items-center gap-3 border-t border-slate-100 pt-5">
          <SaveButton postId={post.id} />
          <span className="ml-auto text-sm text-slate-400">
            {new Date(post.created_at).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      </div>
    </article>
  );
}
