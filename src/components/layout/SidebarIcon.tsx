import type { ReactNode } from "react";

type SidebarIconName =
  | "dashboard"
  | "users"
  | "rejected"
  | "interests"
  | "referrals"
  | "notifications"
  | "subscriptions"
  | "settings"
  | "logout";

export function SidebarIcon({ name }: { name: string }) {
  const paths: Record<SidebarIconName, ReactNode> = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    rejected: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="m16 8 5 5m0-5-5 5" />
      </>
    ),
    interests: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    referrals: (
      <>
        <path d="M7 17 17 7M8 7h9v9" />
        <circle cx="6" cy="18" r="2" />
      </>
    ),
    notifications: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    subscriptions: (
      <>
        <path d="m2 8 2 12h16l2-12-5 4-5-8-5 8-5-4Z" />
        <path d="M4 20h16" />
      </>
    ),
    settings: (
      <>
        <path d="M9.7 2.7h4.6l.5 2.5c.6.2 1.1.5 1.6.9l2.5-.7 2.3 4-1.9 1.7v1.8l1.9 1.7-2.3 4-2.5-.7c-.5.4-1 .7-1.6.9l-.5 2.5H9.7l-.5-2.5a6.5 6.5 0 0 1-1.6-.9l-2.5.7-2.3-4 1.9-1.7v-1.8L2.8 9.4l2.3-4 2.5.7c.5-.4 1-.7 1.6-.9z" />
        <circle cx="12" cy="12" r="3.2" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
      </>
    ),
  };
  const validName = name in paths ? (name as SidebarIconName) : "dashboard";
  return (
    <svg
      className="sidebar-svg-icon max-[767px]:h-3 max-[767px]:w-3"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[validName]}
    </svg>
  );
}
