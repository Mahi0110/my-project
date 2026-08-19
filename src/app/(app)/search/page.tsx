"use client";

import { use, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { search } from "@/lib/db";
import { PostCard } from "@/components/PostCard";
import { CreatorCard } from "@/components/CreatorCard";
import type { PostWithMeta, Profile } from "@/lib/types";

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = use(searchParams);
  const router = useRouter();
  const [query, setQuery] = useState(q ?? "");
  const [posts, setPosts] = useState<PostWithMeta[]>([]);
  const [creators, setCreators] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setPosts([]);
      setCreators([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      search(trimmed).then((r) => {
        setPosts(r.posts);
        setCreators(r.creators);
        setLoading(false);
        setSearched(true);
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  function submit(e: FormEvent) {
    e.preventDefault();
    router.replace(`/search?q=${encodeURIComponent(query.trim())}`, { scroll: false });
  }

  const empty = searched && !loading && posts.length === 0 && creators.length === 0;

  return (
    <div className="mx-auto max-w-3xl">
      <form onSubmit={submit} className="mb-8">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-200">
          <span className="text-slate-400">🔎</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search interests, creators, posts…"
            className="w-full bg-transparent text-lg outline-none"
          />
        </div>
      </form>

      {loading && (
        <div className="flex items-center justify-center py-12 text-slate-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        </div>
      )}

      {!searched && !loading && (
        <p className="py-10 text-center text-slate-500">
          Try &ldquo;robotics&rdquo;, &ldquo;cooking&rdquo;, &ldquo;maya&rdquo; or any interest you love.
        </p>
      )}

      {empty && (
        <p className="py-10 text-center text-slate-500">
          Nothing found for &ldquo;{query.trim()}&rdquo;.
        </p>
      )}

      {creators.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-bold text-slate-900">Creators</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {creators.map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-slate-900">Posts</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} showScore={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
