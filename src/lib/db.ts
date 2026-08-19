import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { INTERESTS } from "@/lib/interests";
import {
  getSessionUserId,
  loadDB,
  persist,
  setSessionUserId,
} from "@/lib/demo-db";
import type {
  CreatorSummary,
  Interest,
  Post,
  PostWithMeta,
  Profile,
  SearchResults,
  SessionUser,
} from "@/lib/types";

type InterestMap = Map<number, Interest>;
type ProfileMap = Map<string, Profile>;

/* ------------------------------------------------------------------ */
/* Shared pure helpers (identical ranking in both modes)               */
/* ------------------------------------------------------------------ */

function matchCount(postInterestIds: number[], userInterestIds: number[]): number {
  const want = new Set(userInterestIds);
  return postInterestIds.filter((id) => want.has(id)).length;
}

function enrichPosts(
  posts: Post[],
  postInterests: Record<number, number[]>,
  interestMap: InterestMap,
  profileMap: ProfileMap,
  scoreOf?: (post: Post) => number
): PostWithMeta[] {
  return posts.map((post) => {
    const ids = postInterests[post.id] ?? [];
    return {
      ...post,
      interests: ids
        .map((id) => interestMap.get(id))
        .filter((i): i is Interest => Boolean(i)),
      author: profileMap.get(post.author_id) ?? unknownProfile(post.author_id),
      score: scoreOf ? scoreOf(post) : undefined,
    };
  });
}

function unknownProfile(id: string): Profile {
  return {
    id,
    username: `user_${id.slice(0, 8)}`,
    display_name: "Unknown user",
    bio: null,
    avatar_url: null,
    is_creator: false,
    onboarding_completed: true,
  };
}

/* ------------------------------------------------------------------ */
/* Supabase helpers                                                    */
/* ------------------------------------------------------------------ */

async function supabaseInterestMap(): Promise<InterestMap> {
  const map = new Map<number, Interest>();
  if (!supabase) return map;
  const { data } = await supabase.from("interests").select("id, name, slug, category");
  const rows = (data as Interest[] | null) ?? [];
  for (const row of rows) map.set(row.id, row);
  // Fall back to the bundled catalogue if the interests table is empty.
  if (map.size === 0) for (const i of INTERESTS) map.set(i.id, i);
  return map;
}

async function supabaseProfileMap(): Promise<ProfileMap> {
  const map = new Map<string, Profile>();
  if (!supabase) return map;
  const { data } = await supabase.from("profiles").select("*");
  for (const row of (data as Profile[] | null) ?? []) map.set(row.id, row);
  return map;
}

async function supabasePostInterests(): Promise<Record<number, number[]>> {
  const result: Record<number, number[]> = {};
  if (!supabase) return result;
  const { data } = await supabase.from("post_interests").select("post_id, interest_id");
  for (const row of (data as { post_id: number; interest_id: number }[] | null) ?? []) {
    (result[row.post_id] ??= []).push(row.interest_id);
  }
  return result;
}

async function supabaseAllPosts(): Promise<Post[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from("posts")
    .select("id, author_id, title, content, created_at")
    .order("created_at", { ascending: false });
  return (data as Post[] | null) ?? [];
}

/* ------------------------------------------------------------------ */
/* Unified accessors (identical behaviour in demo + Supabase modes)    */
/* ------------------------------------------------------------------ */

async function fetchAllPosts(): Promise<Post[]> {
  if (!isSupabaseConfigured) return loadDB().posts;
  return supabaseAllPosts();
}

async function fetchPostInterestsMap(): Promise<Record<number, number[]>> {
  if (!isSupabaseConfigured) return loadDB().postInterests;
  return supabasePostInterests();
}

async function fetchInterestMap(): Promise<InterestMap> {
  if (!isSupabaseConfigured) return new Map(INTERESTS.map((i) => [i.id, i]));
  return supabaseInterestMap();
}

async function fetchProfileMap(): Promise<ProfileMap> {
  if (!isSupabaseConfigured) {
    return new Map(Object.values(loadDB().profiles).map((p) => [p.id, p]));
  }
  return supabaseProfileMap();
}

/** Profiles the viewer follows (behavioral signal). */
async function getFollowedUserIds(userId: string): Promise<Set<string>> {
  if (!isSupabaseConfigured) {
    return new Set(loadDB().follows[userId] ?? []);
  }
  const { data } = await supabase!
    .from("follows")
    .select("following_id")
    .eq("follower_id", userId);
  return new Set(
    ((data as { following_id: string }[] | null) ?? []).map((r) => r.following_id)
  );
}

/** Interests tagged on posts the viewer has saved (behavioral signal). */
async function getSavedInterestIds(userId: string): Promise<Set<number>> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const ids = new Set<number>();
    for (const postId of db.saves[userId] ?? []) {
      for (const interestId of db.postInterests[postId] ?? []) ids.add(interestId);
    }
    return ids;
  }
  const { data: saved } = await supabase!
    .from("saved_posts")
    .select("post_id")
    .eq("user_id", userId);
  const postIds = ((saved as { post_id: number }[] | null) ?? []).map((r) => r.post_id);
  if (postIds.length === 0) return new Set();
  const { data: tags } = await supabase!
    .from("post_interests")
    .select("interest_id")
    .in("post_id", postIds);
  return new Set(((tags as { interest_id: number }[] | null) ?? []).map((r) => r.interest_id));
}

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

export async function getCurrentUser(): Promise<SessionUser | null> {
  if (!isSupabaseConfigured) {
    const id = getSessionUserId();
    if (!id) return null;
    const db = loadDB();
    const user = db.users[id];
    return user ? { id: user.id, email: user.email } : null;
  }
  const { data } = await supabase!.auth.getUser();
  if (!data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
}

export async function signUp(email: string, password: string): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const exists = Object.values(db.users).some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) return { error: "An account with this email already exists." };
    const id = crypto.randomUUID();
    db.users[id] = { id, email: email.trim(), password };
    db.profiles[id] = {
      id,
      username: `user_${id.slice(0, 8)}`,
      display_name: email.trim().split("@")[0] || "New User",
      bio: null,
      avatar_url: null,
      is_creator: false,
      onboarding_completed: false,
    };
    persist(db);
    setSessionUserId(id);
    return { error: null };
  }
  const { error } = await supabase!.auth.signUp({ email, password });
  return { error: error ? error.message : null };
}

export async function signIn(email: string, password: string): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const user = Object.values(db.users).find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!user || user.password !== password) {
      return { error: "Invalid email or password." };
    }
    setSessionUserId(user.id);
    return { error: null };
  }
  const { error } = await supabase!.auth.signInWithPassword({ email, password });
  return { error: error ? error.message : null };
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured) {
    setSessionUserId(null);
    return;
  }
  await supabase!.auth.signOut();
}

/* ------------------------------------------------------------------ */
/* Profiles                                                            */
/* ------------------------------------------------------------------ */

export async function getProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured) return loadDB().profiles[userId] ?? null;
  const { data } = await supabase!
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  return (data as Profile | null) ?? null;
}

export async function updateProfile(
  userId: string,
  patch: Partial<Pick<Profile, "display_name" | "username" | "bio" | "is_creator" | "onboarding_completed" | "avatar_url">>
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const existing = db.profiles[userId];
    if (!existing) return { error: "Profile not found." };
    // Username uniqueness in demo mode.
    if (patch.username) {
      const taken = Object.values(db.profiles).some(
        (p) => p.id !== userId && p.username === patch.username
      );
      if (taken) return { error: "That username is already taken." };
    }
    db.profiles[userId] = { ...existing, ...patch };
    persist(db);
    return { error: null };
  }
  const { error } = await supabase!
    .from("profiles")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", userId);
  return { error: error ? error.message : null };
}

/* ------------------------------------------------------------------ */
/* Interests                                                           */
/* ------------------------------------------------------------------ */

export async function getInterests(): Promise<Interest[]> {
  if (!isSupabaseConfigured) return INTERESTS;
  const map = await supabaseInterestMap();
  const list = Array.from(map.values());
  return list.sort((a, b) => a.id - b.id);
}

export async function getUserInterests(userId: string): Promise<Interest[]> {
  if (!isSupabaseConfigured) {
    const ids = loadDB().userInterests[userId] ?? [];
    return ids
      .map((id) => INTERESTS.find((i) => i.id === id))
      .filter((i): i is Interest => Boolean(i));
  }
  const { data } = await supabase!
    .from("user_interests")
    .select("interest_id")
    .eq("user_id", userId);
  const map = await supabaseInterestMap();
  const ids = (data as { interest_id: number }[] | null) ?? [];
  return ids
    .map((r) => map.get(r.interest_id))
    .filter((i): i is Interest => Boolean(i));
}

export async function setUserInterests(
  userId: string,
  interestIds: number[]
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    db.userInterests[userId] = interestIds;
    persist(db);
    return { error: null };
  }
  const { error: delErr } = await supabase!
    .from("user_interests")
    .delete()
    .eq("user_id", userId);
  if (delErr) return { error: delErr.message };
  if (interestIds.length === 0) return { error: null };
  const { error } = await supabase!
    .from("user_interests")
    .insert(interestIds.map((interest_id) => ({ user_id: userId, interest_id })));
  return { error: error ? error.message : null };
}

/* ------------------------------------------------------------------ */
/* Posts                                                               */
/* ------------------------------------------------------------------ */

export async function getFeedPosts(userId: string): Promise<PostWithMeta[]> {
  const userInterests = await getUserInterests(userId);
  const explicitIds = userInterests.map((i) => i.id);
  if (explicitIds.length === 0) return [];

  const [posts, postInterests, interestMap, profileMap, followedIds, savedIds] =
    await Promise.all([
      fetchAllPosts(),
      fetchPostInterestsMap(),
      fetchInterestMap(),
      fetchProfileMap(),
      getFollowedUserIds(userId),
      getSavedInterestIds(userId),
    ]);

  const explicit = new Set(explicitIds);

  // Relevance v2 (explainable, still no ML):
  //   +1     per matching explicit interest (Interest DNA)
  //   +0.5   author is followed
  //   +0.5   post matches an interest the viewer has saved content in
  // Ties break by recency. Interest relevance always outweighs behaviour.
  return posts
    .map((post) => {
      const ids = postInterests[post.id] ?? [];
      const score = matchCount(ids, explicitIds);
      if (score === 0) return null;
      const followed = followedIds.has(post.author_id);
      const saveBoosted = ids.some((id) => !explicit.has(id) && savedIds.has(id));
      const relevance = score + (followed ? 0.5 : 0) + (saveBoosted ? 0.5 : 0);
      return { post, score, followed, saveBoosted, relevance };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .sort((a, b) => {
      if (a.relevance !== b.relevance) return b.relevance - a.relevance;
      return (
        new Date(b.post.created_at).getTime() - new Date(a.post.created_at).getTime()
      );
    })
    .map(({ post, score, followed, saveBoosted }) => {
      const ids = postInterests[post.id] ?? [];
      return {
        ...post,
        interests: ids
          .map((id) => interestMap.get(id))
          .filter((i): i is Interest => Boolean(i)),
        author: profileMap.get(post.author_id) ?? unknownProfile(post.author_id),
        score,
        followed,
        saveBoosted,
      };
    });
}

/** Posts from creators the viewer follows, newest first (the "Following" feed). */
export async function getFollowingFeedPosts(userId: string): Promise<PostWithMeta[]> {
  const followedIds = await getFollowedUserIds(userId);
  if (followedIds.size === 0) return [];
  const [posts, postInterests, interestMap, profileMap] = await Promise.all([
    fetchAllPosts(),
    fetchPostInterestsMap(),
    fetchInterestMap(),
    fetchProfileMap(),
  ]);
  return posts
    .filter((p) => followedIds.has(p.author_id))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((post) => enrichPosts([post], postInterests, interestMap, profileMap)[0]);
}

export async function getPost(postId: number): Promise<PostWithMeta | null> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return null;
    const interestMap = new Map(INTERESTS.map((i) => [i.id, i]));
    const profileMap = new Map(Object.values(db.profiles).map((p) => [p.id, p]));
    return enrichPosts([post], db.postInterests, interestMap, profileMap)[0];
  }
  const { data } = await supabase!
    .from("posts")
    .select("id, author_id, title, content, created_at")
    .eq("id", postId)
    .maybeSingle();
  if (!data) return null;
  const [postInterests, interestMap, profileMap] = await Promise.all([
    supabasePostInterests(),
    supabaseInterestMap(),
    supabaseProfileMap(),
  ]);
  return enrichPosts([data as Post], postInterests, interestMap, profileMap)[0];
}

export async function getPostsByCreator(creatorId: string): Promise<PostWithMeta[]> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const posts = db.posts
      .filter((p) => p.author_id === creatorId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const interestMap = new Map(INTERESTS.map((i) => [i.id, i]));
    const profileMap = new Map(Object.values(db.profiles).map((p) => [p.id, p]));
    return enrichPosts(posts, db.postInterests, interestMap, profileMap);
  }
  const { data } = await supabase!
    .from("posts")
    .select("id, author_id, title, content, created_at")
    .eq("author_id", creatorId)
    .order("created_at", { ascending: false });
  const [postInterests, interestMap, profileMap] = await Promise.all([
    supabasePostInterests(),
    supabaseInterestMap(),
    supabaseProfileMap(),
  ]);
  return enrichPosts((data as Post[] | null) ?? [], postInterests, interestMap, profileMap);
}

export async function createPost(input: {
  authorId: string;
  title: string;
  content: string;
  interestIds: number[];
}): Promise<{ postId?: number; error?: string }> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const id = 100000 + Math.floor(Math.random() * 900000);
    db.posts.unshift({
      id,
      author_id: input.authorId,
      title: input.title.trim(),
      content: input.content.trim() || null,
      created_at: new Date().toISOString(),
    });
    db.postInterests[id] = input.interestIds;
    persist(db);
    return { postId: id };
  }
  const { data: post, error } = await supabase!
    .from("posts")
    .insert({
      author_id: input.authorId,
      title: input.title.trim(),
      content: input.content.trim() || null,
    })
    .select("id")
    .single();
  if (error) return { error: error.message };
  if (input.interestIds.length > 0) {
    const { error: tagErr } = await supabase!
      .from("post_interests")
      .insert(
        input.interestIds.map((interest_id) => ({
          post_id: (post as { id: number }).id,
          interest_id,
        }))
      );
    if (tagErr) return { error: tagErr.message };
  }
  return { postId: (post as { id: number }).id };
}

/* ------------------------------------------------------------------ */
/* Creators                                                            */
/* ------------------------------------------------------------------ */

export async function getRecommendedCreators(userId: string): Promise<CreatorSummary[]> {
  const feed = await getFeedPosts(userId);
  const byAuthor = new Map<string, { profile: Profile; score: number }>();
  for (const post of feed) {
    const entry = byAuthor.get(post.author_id);
    if (entry) entry.score += post.score ?? 0;
    else byAuthor.set(post.author_id, { profile: post.author, score: post.score ?? 0 });
  }
  return Array.from(byAuthor.values())
    .filter((e) => e.profile.id !== userId)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((e) => ({ ...e.profile, matchScore: e.score }));
}

export async function getCreator(creatorId: string): Promise<CreatorSummary | null> {
  const profile = await getProfile(creatorId);
  if (!profile) return null;
  const posts = await getPostsByCreator(creatorId);
  const [followers, following] = await Promise.all([
    getFollowerCount(creatorId),
    getFollowingCount(creatorId),
  ]);
  return { ...profile, posts, followers, following };
}

export async function getAllCreators(): Promise<Profile[]> {
  if (!isSupabaseConfigured) {
    return Object.values(loadDB().profiles).filter((p) => p.is_creator);
  }
  const { data } = await supabase!.from("profiles").select("*").eq("is_creator", true);
  return (data as Profile[] | null) ?? [];
}

/* ------------------------------------------------------------------ */
/* Follow / Save                                                       */
/* ------------------------------------------------------------------ */

export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
  if (!isSupabaseConfigured) {
    return (loadDB().follows[followerId] ?? []).includes(followingId);
  }
  const { data } = await supabase!
    .from("follows")
    .select("*")
    .eq("follower_id", followerId)
    .eq("following_id", followingId)
    .maybeSingle();
  return Boolean(data);
}

export async function follow(followerId: string, followingId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const list = db.follows[followerId] ?? [];
    if (!list.includes(followingId)) db.follows[followerId] = [...list, followingId];
    persist(db);
    return;
  }
  await supabase!
    .from("follows")
    .upsert({ follower_id: followerId, following_id: followingId });
}

export async function unfollow(followerId: string, followingId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    db.follows[followerId] = (db.follows[followerId] ?? []).filter((id) => id !== followingId);
    persist(db);
    return;
  }
  await supabase!
    .from("follows")
    .delete()
    .eq("follower_id", followerId)
    .eq("following_id", followingId);
}

export async function getFollowerCount(userId: string): Promise<number> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    return Object.values(db.follows).filter((list) => list.includes(userId)).length;
  }
  const { count } = await supabase!
    .from("follows")
    .select("*", { count: "exact", head: true })
    .eq("following_id", userId);
  return count ?? 0;
}

export async function getFollowingCount(userId: string): Promise<number> {
  if (!isSupabaseConfigured) {
    return (loadDB().follows[userId] ?? []).length;
  }
  const { count } = await supabase!
    .from("follows")
    .select("*", { count: "exact", head: true })
    .eq("follower_id", userId);
  return count ?? 0;
}

export async function isSaved(userId: string, postId: number): Promise<boolean> {
  if (!isSupabaseConfigured) {
    return (loadDB().saves[userId] ?? []).includes(postId);
  }
  const { data } = await supabase!
    .from("saved_posts")
    .select("*")
    .eq("user_id", userId)
    .eq("post_id", postId)
    .maybeSingle();
  return Boolean(data);
}

export async function savePost(userId: string, postId: number): Promise<void> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const list = db.saves[userId] ?? [];
    if (!list.includes(postId)) db.saves[userId] = [...list, postId];
    persist(db);
    return;
  }
  await supabase!.from("saved_posts").upsert({ user_id: userId, post_id: postId });
}

export async function unsavePost(userId: string, postId: number): Promise<void> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    db.saves[userId] = (db.saves[userId] ?? []).filter((id) => id !== postId);
    persist(db);
    return;
  }
  await supabase!.from("saved_posts").delete().eq("user_id", userId).eq("post_id", postId);
}

export async function getSavedPosts(userId: string): Promise<PostWithMeta[]> {
  if (!isSupabaseConfigured) {
    const db = loadDB();
    const ids = db.saves[userId] ?? [];
    const posts = db.posts.filter((p) => ids.includes(p.id));
    const interestMap = new Map(INTERESTS.map((i) => [i.id, i]));
    const profileMap = new Map(Object.values(db.profiles).map((p) => [p.id, p]));
    return enrichPosts(posts, db.postInterests, interestMap, profileMap);
  }
  const { data } = await supabase!
    .from("saved_posts")
    .select("post_id")
    .eq("user_id", userId);
  const ids = (data as { post_id: number }[] | null)?.map((r) => r.post_id) ?? [];
  if (ids.length === 0) return [];
  const { data: posts } = await supabase!
    .from("posts")
    .select("id, author_id, title, content, created_at")
    .in("id", ids);
  const [postInterests, interestMap, profileMap] = await Promise.all([
    supabasePostInterests(),
    supabaseInterestMap(),
    supabaseProfileMap(),
  ]);
  return enrichPosts((posts as Post[] | null) ?? [], postInterests, interestMap, profileMap);
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

export async function search(query: string): Promise<SearchResults> {
  const q = query.trim().toLowerCase();
  if (!q) return { posts: [], creators: [] };

  if (!isSupabaseConfigured) {
    const db = loadDB();
    const interestMap = new Map(INTERESTS.map((i) => [i.id, i]));
    const profileMap = new Map(Object.values(db.profiles).map((p) => [p.id, p]));
    const creators = Object.values(db.profiles).filter(
      (p) =>
        p.username.toLowerCase().includes(q) ||
        p.display_name.toLowerCase().includes(q) ||
        (p.bio ?? "").toLowerCase().includes(q)
    );
    const posts = enrichPosts(db.posts, db.postInterests, interestMap, profileMap).filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.content ?? "").toLowerCase().includes(q) ||
        p.author.username.toLowerCase().includes(q) ||
        p.author.display_name.toLowerCase().includes(q) ||
        p.interests.some((i) => i.name.toLowerCase().includes(q))
    );
    return { posts, creators };
  }

  const [posts, postInterests, interestMap, profileMap] = await Promise.all([
    supabaseAllPosts(),
    supabasePostInterests(),
    supabaseInterestMap(),
    supabaseProfileMap(),
  ]);
  const enriched = enrichPosts(posts, postInterests, interestMap, profileMap);
  const matchedPosts = enriched.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      (p.content ?? "").toLowerCase().includes(q) ||
      p.author.username.toLowerCase().includes(q) ||
      p.author.display_name.toLowerCase().includes(q) ||
      p.interests.some((i) => i.name.toLowerCase().includes(q))
  );
  const creators = Array.from(profileMap.values()).filter(
    (p) =>
      p.username.toLowerCase().includes(q) ||
      p.display_name.toLowerCase().includes(q) ||
      (p.bio ?? "").toLowerCase().includes(q)
  );
  return { posts: matchedPosts, creators };
}
