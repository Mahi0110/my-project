import Link from "next/link";
import type { PostWithMeta } from "@/lib/types";
import { Avatar } from "@/components/Avatar";
import { InterestChip } from "@/components/InterestChip";
import { SaveButton } from "@/components/SaveButton";
import { FollowButton } from "@/components/FollowButton";

export function PostCard({
  post,
  showScore = true,
}: {
  post: PostWithMeta;
  showScore?: boolean;
}) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/creators/${post.author.id}`}
          className="flex items-center gap-3"
        >
          <Avatar profile={post.author} />
          <div>
            <p className="font-semibold leading-tight text-slate-900">
              {post.author.display_name}
            </p>
            <p className="text-sm text-slate-500">@{post.author.username}</p>
          </div>
        </Link>
        {showScore && (
          <div className="flex shrink-0 flex-col items-end gap-1">
            {typeof post.score === "number" && post.score > 0 && (
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
                {post.score} match{post.score === 1 ? "" : "es"}
              </span>
            )}
            {post.followed && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                Following
              </span>
            )}
            {post.saveBoosted && (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                Boosted by saves
              </span>
            )}
          </div>
        )}
      </div>

      <div>
        <Link href={`/posts/${post.id}`}>
          <h2 className="text-lg font-bold leading-snug text-slate-900 hover:text-brand-700">
            {post.title}
          </h2>
        </Link>
        {post.content && (
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {post.content}
          </p>
        )}
      </div>

      {post.interests.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {post.interests.map((interest) => (
            <InterestChip key={interest.id} interest={interest} className="px-2.5 py-0.5 text-xs" />
          ))}
        </div>
      )}

      <div className="mt-auto flex items-center gap-2 border-t border-slate-100 pt-4">
        <SaveButton postId={post.id} />
        <Link
          href={`/posts/${post.id}`}
          className="rounded-full px-4 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
        >
          View
        </Link>
        <div className="ml-auto">
          <FollowButton targetUserId={post.author.id} size="sm" />
        </div>
      </div>
    </article>
  );
}
