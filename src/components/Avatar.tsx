import type { Profile } from "@/lib/types";

const PALETTE = [
  "bg-violet-500",
  "bg-fuchsia-500",
  "bg-pink-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-emerald-500",
  "bg-teal-500",
  "bg-sky-500",
  "bg-indigo-500",
];

function hashString(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (h * 31 + value.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function Avatar({
  profile,
  size = "md",
}: {
  profile: Pick<Profile, "display_name" | "avatar_url" | "id">;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-7 w-7 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-16 w-16 text-xl",
  };
  const initials = profile.display_name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

  if (profile.avatar_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.avatar_url}
        alt={profile.display_name}
        className={`${sizes[size]} rounded-full object-cover ring-2 ring-white`}
      />
    );
  }

  const color = PALETTE[hashString(profile.id) % PALETTE.length];
  return (
    <div
      className={`${sizes[size]} ${color} flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white`}
      aria-label={profile.display_name}
    >
      {initials}
    </div>
  );
}
