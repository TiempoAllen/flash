import React from "react";

// Confidence-rating colours, matching the rating buttons on the study page.
const RATING_COLORS: Record<number, string> = {
  1: "bg-red-500",
  2: "bg-orange-500",
  3: "bg-yellow-400",
  4: "bg-blue-500",
  5: "bg-green-500",
};

type CircleProgressProps = {
  /** Rating given to this card this round (1–5), or null/undefined if not yet answered. */
  rating?: number | null;
  /** Whether this is the card currently being studied. */
  isCurrent?: boolean;
};

export default function CircleProgress({
  rating,
  isCurrent = false,
}: CircleProgressProps) {
  const color = rating ? RATING_COLORS[rating] : "bg-[#2e2e2e]";
  const highlight = isCurrent
    ? "ring-4 ring-blue-500/50 scale-110"
    : "";

  return (
    <li>
      <div
        className={`w-10 aspect-square rounded-full transition-all duration-300 ${color} ${highlight}`}
      />
    </li>
  );
}
