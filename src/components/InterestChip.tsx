import type { Interest } from "@/lib/types";

export function InterestChip({
  interest,
  selected = false,
  onClick,
  className = "",
}: {
  interest: Interest;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium transition ${
        selected
          ? "bg-brand-600 text-white shadow-sm"
          : onClick
          ? "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-300"
          : "bg-brand-50 text-brand-700 ring-1 ring-brand-200"
      } ${className}`}
    >
      {interest.name}
    </Tag>
  );
}
