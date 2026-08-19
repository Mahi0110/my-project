"use client";

import { useEffect, useState } from "react";
import { follow, isFollowing, unfollow } from "@/lib/db";
import { useAuth } from "@/components/AuthProvider";

export function FollowButton({
  targetUserId,
  size = "md",
  onToggle,
}: {
  targetUserId: string;
  size?: "sm" | "md";
  onToggle?: (following: boolean) => void;
}) {
  const { user } = useAuth();
  const [following, setFollowing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || user.id === targetUserId) return;
    isFollowing(user.id, targetUserId).then(setFollowing);
  }, [user, targetUserId]);

  if (!user || user.id === targetUserId) return null;

  const padding = size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm";

  async function toggle() {
    if (busy) return;
    setBusy(true);
    if (following) await unfollow(user!.id, targetUserId);
    else await follow(user!.id, targetUserId);
    setFollowing(!following);
    onToggle?.(!following);
    setBusy(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`${padding} rounded-full font-semibold transition ${
        following
          ? "bg-slate-100 text-slate-700 ring-1 ring-slate-300 hover:bg-slate-200"
          : "bg-brand-600 text-white hover:bg-brand-700"
      }`}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
