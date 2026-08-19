import type { Interest } from "@/lib/types";

/**
 * The static interests catalogue. In Supabase mode this list is mirrored by
 * `supabase/seed.sql` (same ids), so Interest DNA and ranking behave
 * identically in both modes.
 */
export const INTERESTS: Interest[] = [
  { id: 1, name: "AI", slug: "ai", category: "Technology" },
  { id: 2, name: "Python", slug: "python", category: "Technology" },
  { id: 3, name: "Robotics", slug: "robotics", category: "Technology" },
  { id: 4, name: "Computer Vision", slug: "computer-vision", category: "Technology" },
  { id: 5, name: "Web Development", slug: "web-development", category: "Technology" },
  { id: 6, name: "Cybersecurity", slug: "cybersecurity", category: "Technology" },
  { id: 7, name: "Space", slug: "space", category: "Science" },
  { id: 8, name: "Physics", slug: "physics", category: "Science" },
  { id: 9, name: "Biology", slug: "biology", category: "Science" },
  { id: 10, name: "Climate", slug: "climate", category: "Science" },
  { id: 11, name: "Photography", slug: "photography", category: "Creative" },
  { id: 12, name: "Design", slug: "design", category: "Creative" },
  { id: 13, name: "Illustration", slug: "illustration", category: "Creative" },
  { id: 14, name: "Music", slug: "music", category: "Creative" },
  { id: 15, name: "Writing", slug: "writing", category: "Creative" },
  { id: 16, name: "Travel", slug: "travel", category: "Lifestyle" },
  { id: 17, name: "Cooking", slug: "cooking", category: "Lifestyle" },
  { id: 18, name: "Fitness", slug: "fitness", category: "Lifestyle" },
  { id: 19, name: "Mindfulness", slug: "mindfulness", category: "Lifestyle" },
  { id: 20, name: "Startups", slug: "startups", category: "Business" },
  { id: 21, name: "Marketing", slug: "marketing", category: "Business" },
  { id: 22, name: "Investing", slug: "investing", category: "Business" },
  { id: 23, name: "Gaming", slug: "gaming", category: "Entertainment" },
  { id: 24, name: "Gardening", slug: "gardening", category: "Hobby" },
  { id: 25, name: "Woodworking", slug: "woodworking", category: "Hobby" },
];

export const interestById = (id: number): Interest | undefined =>
  INTERESTS.find((i) => i.id === id);

export const interestsByIds = (ids: number[]): Interest[] =>
  ids
    .map((id) => interestById(id))
    .filter((i): i is Interest => Boolean(i));

/** Group the catalogue by category, preserving catalogue order. */
export const interestsByCategory = (): { category: string; items: Interest[] }[] => {
  const groups = new Map<string, Interest[]>();
  for (const interest of INTERESTS) {
    const key = interest.category ?? "Other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(interest);
  }
  return Array.from(groups.entries()).map(([category, items]) => ({ category, items }));
};
