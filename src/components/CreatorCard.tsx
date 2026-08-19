import Link from "next/link";
import type { CreatorSummary } from "@/lib/types";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";

export function CreatorCard({ creator }: { creator: CreatorSummary }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-center gap-3">
        <Link href={`/creators/${creator.id}`}>
          <Avatar profile={creator} />
        </Link>
        <div className="min-w-0">
          <Link
            href={`/creators/${creator.id}`}
            className="block truncate font-semibold text-slate-900 hover:text-brand-700"
          >
            {creator.display_name}
          </Link>
          <p className="truncate text-sm text-slate-500">@{creator.username}</p>
        </div>
      </div>

      {creator.bio && (
        <p className="line-clamp-2 text-sm text-slate-600">{creator.bio}</p>
      )}

      {typeof creator.matchScore === "number" && creator.matchScore > 0 && (
        <p className="text-xs font-medium text-brand-700">
          Matches {creator.matchScore} of your interest{creator.matchScore === 1 ? "" : "s"}
        </p>
      )}

      <div className="mt-auto flex items-center gap-2 pt-1">
        <FollowButton targetUserId={creator.id} size="sm" />
        <Link
          href={`/creators/${creator.id}`}
          className="ml-auto text-sm font-semibold text-brand-700 hover:underline"
        >
          View profile →
        </Link>
      </div>
    </div>
  );
}
