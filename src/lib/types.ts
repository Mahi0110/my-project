export interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  is_creator: boolean;
  onboarding_completed: boolean;
}

export interface Interest {
  id: number;
  name: string;
  slug: string;
  category: string | null;
}

export interface Post {
  id: number;
  author_id: string;
  title: string;
  content: string | null;
  created_at: string;
}

/** A post enriched with its interest tags and author profile. */
export interface PostWithMeta extends Post {
  interests: Interest[];
  author: Profile;
  /** Number of the viewer's explicit interests this post matches (0 = no match). */
  score?: number;
  /** The viewer follows this post's author. */
  followed?: boolean;
  /** Post matches an interest the viewer has saved content in (ranking boost). */
  saveBoosted?: boolean;
}

export interface CreatorSummary extends Profile {
  /** Posts authored by this creator. */
  posts?: PostWithMeta[];
  /** Aggregate interest-match score for the current viewer. */
  matchScore?: number;
  followed?: boolean;
  followers?: number;
  following?: number;
}

export interface SessionUser {
  id: string;
  email: string;
}

export interface SearchResults {
  posts: PostWithMeta[];
  creators: Profile[];
}
