import type { ReactNode } from "react";

type IconName =
  | "revenue"
  | "users"
  | "matches"
  | "deleted"
  | "male"
  | "female"
  | "paid"
  | "unpaid";

const iconPaths: Record<IconName, ReactNode> = {
  revenue: (
    <>
      <circle cx="9" cy="15" r="6" />
      <path d="M9 12v6m-2-4h3a1.5 1.5 0 0 1 0 3H8m5-9a6 6 0 0 1 6 6m-3-9a6 6 0 0 1 6 6" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  matches: (
    <>
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
      <path d="m8 12 2 2 5-5" />
    </>
  ),
  deleted: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="m17 8 5 5m0-5-5 5" />
    </>
  ),
  male: (
    <>
      <circle cx="10" cy="8" r="4" />
      <path d="M4 21v-2a6 6 0 0 1 12 0v2m1-18h4v4m-4-4 4 4" />
    </>
  ),
  female: (
    <>
      <circle cx="10" cy="8" r="4" />
      <path d="M4 21v-2a6 6 0 0 1 12 0v2m2-13v6m-3-3h6" />
    </>
  ),
  paid: (
    <>
      <circle cx="10" cy="8" r="4" />
      <path d="M4 21v-2a6 6 0 0 1 12 0v2m1-5 2 2 4-4" />
    </>
  ),
  unpaid: (
    <>
      <circle cx="10" cy="8" r="4" />
      <path d="M4 21v-2a6 6 0 0 1 12 0v2m2-7v6m-3-3h6" />
    </>
  ),
};

export function MetricIcon({
  name,
  tone,
}: {
  name: string;
  tone?: "orange" | "dark";
}) {
  const iconName = name in iconPaths ? (name as IconName) : "users";
  return (
    <span
      className={`metric-icon ${tone === "orange" ? "metric-icon-orange" : ""}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {iconPaths[iconName]}
      </svg>
    </span>
  );
}
