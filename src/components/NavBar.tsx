"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Avatar } from "@/components/Avatar";
import { isSupabaseConfigured } from "@/lib/supabase";

export function NavBar() {
  const { user, profile, signOut } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState("");

  function submitSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  async function handleSignOut() {
    await signOut();
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/home" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-fuchsia-500 text-lg font-black text-white">
            I
          </span>
          <span className="hidden text-lg font-bold text-slate-900 sm:block">
            InterestMatch
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink href="/home">Discover</NavLink>
          <NavLink href="/search">Search</NavLink>
          <NavLink href="/profile">Profile</NavLink>
          {profile?.is_creator && <NavLink href="/create">Create</NavLink>}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto flex-1 sm:max-w-xs">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search interests, creators, posts…"
            className="w-full rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-sm outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-200"
          />
        </form>

        {profile && (
          <Link href="/profile" className="flex items-center gap-2">
            <Avatar profile={profile} size="sm" />
            <span className="hidden text-sm font-medium text-slate-700 lg:block">
              {profile.display_name}
            </span>
          </Link>
        )}

        <button
          onClick={handleSignOut}
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          Sign out
        </button>

        {!isSupabaseConfigured && (
          <span
            title="Running in local demo mode — data lives in your browser until you add Supabase credentials."
            className="hidden rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 lg:block"
          >
            Demo
          </span>
        )}
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    >
      {children}
    </Link>
  );
}
