import type { Post, Profile } from "@/lib/types";

/**
 * DEMO MODE data store.
 *
 * When Supabase credentials are not configured the app runs entirely against
 * this browser-persisted store (localStorage). It is a stand-in so every
 * product flow can be exercised before wiring up a real Supabase project.
 *
 * NOTE: demo "passwords" are stored in plain text in localStorage purely for
 * the local demo. A real deployment must use Supabase Auth (never store
 * credentials yourself).
 */

const LS_SESSION = "interestmatch.demo.session";
const LS_DB = "interestmatch.demo.db.v1";

export interface DemoUser {
  id: string;
  email: string;
  password: string;
}

export interface DemoDB {
  users: Record<string, DemoUser>;
  profiles: Record<string, Profile>;
  userInterests: Record<string, number[]>;
  follows: Record<string, string[]>;
  saves: Record<string, number[]>;
  posts: Post[];
  postInterests: Record<number, number[]>;
}

const DEMO_PROFILE_IDS = {
  maya: "11111111-1111-4111-8111-111111111111",
  ravi: "22222222-2222-4222-8222-222222222222",
  sofia: "33333333-3333-4333-8333-333333333333",
  leo: "44444444-4444-4444-8444-444444444444",
  nina: "55555555-5555-4555-8555-555555555555",
  tom: "66666666-6666-4666-8666-666666666666",
  aisha: "77777777-7777-4777-8777-777777777777",
} as const;

function profile(
  id: string,
  username: string,
  display_name: string,
  bio: string,
  is_creator: boolean
): Profile {
  return {
    id,
    username,
    display_name,
    bio,
    avatar_url: null,
    is_creator,
    onboarding_completed: true,
  };
}

function seed(): DemoDB {
  const profiles: Record<string, Profile> = {
    [DEMO_PROFILE_IDS.maya]: profile(
      DEMO_PROFILE_IDS.maya,
      "mayacodes",
      "Maya Chen",
      "ML engineer building tiny, useful computer-vision apps.",
      true
    ),
    [DEMO_PROFILE_IDS.ravi]: profile(
      DEMO_PROFILE_IDS.ravi,
      "ravirobotics",
      "Ravi Patel",
      "Tinkering with robots and Raspberry Pis. ROS evangelist.",
      true
    ),
    [DEMO_PROFILE_IDS.sofia]: profile(
      DEMO_PROFILE_IDS.sofia,
      "sofiaskitchen",
      "Sofia Rossi",
      "Weeknight cook sharing real, testable recipes.",
      true
    ),
    [DEMO_PROFILE_IDS.leo]: profile(
      DEMO_PROFILE_IDS.leo,
      "leolens",
      "Leo Park",
      "Travel & landscape photographer chasing golden hour.",
      true
    ),
    [DEMO_PROFILE_IDS.nina]: profile(
      DEMO_PROFILE_IDS.nina,
      "ninawrites",
      "Nina Okafor",
      "Writer. Newsletter operator. Startup storyteller.",
      true
    ),
    [DEMO_PROFILE_IDS.tom]: profile(
      DEMO_PROFILE_IDS.tom,
      "tominvests",
      "Tom Brandt",
      "Long-term investing and climate-tech markets.",
      true
    ),
    [DEMO_PROFILE_IDS.aisha]: profile(
      DEMO_PROFILE_IDS.aisha,
      "aishamakes",
      "Aisha Noor",
      "Woodworker and gardener making things by hand.",
      true
    ),
  };

  const posts: Post[] = [
    { id: 101, author_id: DEMO_PROFILE_IDS.maya, title: "Building a computer vision model to identify garden birds", content: "I trained a small EfficientNet on my own photos and got 92% accuracy on 12 local species. Here's the dataset, the training loop, and the mistakes I made along the way.", created_at: "2026-08-17T09:00:00.000Z" },
    { id: 102, author_id: DEMO_PROFILE_IDS.maya, title: "Fine-tuning a small vision transformer on a budget", content: "You don't need a GPU cluster. Full walkthrough of fine-tuning a ViT on a single RTX 3060 for under $30 of cloud compute.", created_at: "2026-08-12T14:30:00.000Z" },
    { id: 103, author_id: DEMO_PROFILE_IDS.ravi, title: "How I built a line-following robot with a Raspberry Pi", content: "Part 1 of my autonomous rover series: chassis, motor drivers, a Pi camera, and a PID controller in Python.", created_at: "2026-08-16T18:00:00.000Z" },
    { id: 104, author_id: DEMO_PROFILE_IDS.ravi, title: "ROS 2 for beginners: my first autonomous rover", content: "Getting started with ROS 2 felt overwhelming, so I wrote the guide I wish I had: nodes, topics, and my first waypoint mission.", created_at: "2026-08-08T11:15:00.000Z" },
    { id: 105, author_id: DEMO_PROFILE_IDS.sofia, title: "One-pan weeknight pasta that actually tastes good", content: "Creamy tomato, garlic, and basil — one pan, 20 minutes, and no sad leftovers. The recipe plus three easy swaps.", created_at: "2026-08-18T19:00:00.000Z" },
    { id: 106, author_id: DEMO_PROFILE_IDS.sofia, title: "Street food tour: 5 dishes from Naples", content: "From fried pizza to sfogliatella, the five bites that made my trip — and where to find them.", created_at: "2026-08-05T16:45:00.000Z" },
    { id: 107, author_id: DEMO_PROFILE_IDS.leo, title: "Golden hour: manual settings for travel photography", content: "Aperture, shutter, ISO — the three settings I set before every golden-hour shoot and why.", created_at: "2026-08-15T06:20:00.000Z" },
    { id: 108, author_id: DEMO_PROFILE_IDS.leo, title: "Color theory for moody landscape edits", content: "How I use complementary colors and a split tone to turn flat RAW files into moody, film-like scenes.", created_at: "2026-08-10T20:10:00.000Z" },
    { id: 109, author_id: DEMO_PROFILE_IDS.nina, title: "How I turned my newsletter into a startup", content: "Six months from 500 subscribers to a paying product. The positioning, pricing, and pivots that mattered.", created_at: "2026-08-14T13:00:00.000Z" },
    { id: 110, author_id: DEMO_PROFILE_IDS.nina, title: "Writing hooks that make people keep reading", content: "Five openers I test in every post, with before/after examples from my own drafts.", created_at: "2026-08-07T15:30:00.000Z" },
    { id: 111, author_id: DEMO_PROFILE_IDS.tom, title: "Index funds vs. stock picking for beginners", content: "The honest math on why most people should just buy the index — and when picking can make sense.", created_at: "2026-08-16T08:00:00.000Z" },
    { id: 112, author_id: DEMO_PROFILE_IDS.tom, title: "Climate tech: where the smart money is going", content: "Batteries, carbon removal, grid software — a survey of the sectors investors are actually funding.", created_at: "2026-08-09T17:30:00.000Z" },
    { id: 113, author_id: DEMO_PROFILE_IDS.aisha, title: "Building a walnut coffee table with hand tools", content: "No power tools, no plans — just a slab, chisels, and patience. Full build notes and finish schedule.", created_at: "2026-08-13T10:00:00.000Z" },
    { id: 114, author_id: DEMO_PROFILE_IDS.aisha, title: "Starting a small pollinator garden from scratch", content: "Choosing native plants, building healthy soil, and getting bees in your yard in one season.", created_at: "2026-08-06T12:00:00.000Z" },
    { id: 115, author_id: DEMO_PROFILE_IDS.maya, title: "Why Python is still the best language for AI prototyping", content: "Ecosystem velocity beats raw speed for research. My case for Python in 2026, with code comparisons.", created_at: "2026-08-03T09:45:00.000Z" },
    { id: 116, author_id: DEMO_PROFILE_IDS.leo, title: "Designing a photo book with a cohesive layout", content: "Grid, pacing, and typography — how I lay out a 40-page travel book that feels intentional.", created_at: "2026-08-02T21:00:00.000Z" },
  ];

  const postInterests: Record<number, number[]> = {
    101: [4, 1, 2],
    102: [4, 1],
    103: [3, 2],
    104: [3, 1],
    105: [17],
    106: [17, 16],
    107: [11, 16],
    108: [11, 12],
    109: [15, 20],
    110: [15, 21],
    111: [22],
    112: [22, 10, 20],
    113: [25, 12],
    114: [24, 10],
    115: [1, 2],
    116: [12, 11],
  };

  return {
    users: {},
    profiles,
    userInterests: {},
    follows: {},
    saves: {},
    posts,
    postInterests,
  };
}

export function loadDB(): DemoDB {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(LS_DB);
    if (raw) return JSON.parse(raw) as DemoDB;
  } catch {
    /* fall through to a fresh seed */
  }
  const db = seed();
  persist(db);
  return db;
}

export function persist(db: DemoDB): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LS_DB, JSON.stringify(db));
}

export function getSessionUserId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(LS_SESSION);
}

export function setSessionUserId(id: string | null): void {
  if (typeof window === "undefined") return;
  if (id === null) window.localStorage.removeItem(LS_SESSION);
  else window.localStorage.setItem(LS_SESSION, id);
}

export function resetDemoData(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LS_DB);
  window.localStorage.removeItem(LS_SESSION);
}
