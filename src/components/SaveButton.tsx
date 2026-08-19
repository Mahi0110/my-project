"use client";

import { useEffect, useState } from "react";
import { isSaved, savePost, unsavePost } from "@/lib/db";
import { useAuth } from "@/components/AuthProvider";

export function SaveButton({
  postId,
  size = "md",
  onToggle,
}: {
  postId: number;
  size?: "sm" | "md";
  onToggle?: (saved: boolean) => void;
}) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    isSaved(user.id, postId).then(setSaved);
  }, [user, postId]);

  if (!user) return null;

  const padding = size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm";

  async function toggle() {
    if (busy) return;
    setBusy(true);
    if (saved) await unsavePost(user!.id, postId);
    else await savePost(user!.id, postId);
    setSaved(!saved);
    onToggle?.(!saved);
    setBusy(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      className={`${padding} rounded-full font-semibold transition ${
        saved
          ? "bg-rose-50 text-rose-600 ring-1 ring-rose-200 hover:bg-rose-100"
          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
      }`}
    >
      {saved ? "✓ Saved" : "Save"}
    </button>
  );
}
