import { useEffect, useRef, useState } from "react";
import { getAdminAlerts, getCurrentAdminProfile, type AdminAlert, type AdminProfile } from "../../services/api";
import { navigateTo } from "../../utils/helpers";

const pageNames: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/users": "User Management",
  "/rejected-profiles": "Rejected Profiles",
  "/interests": "Interests",
  "/referrals": "Entry Plan Management",
  "/notifications": "Admin Announcements",
  "/announcements": "Admin Announcements",
  "/subscriptions": "Subscriptions",
  "/settings": "Settings",
};

export function Header({
  city,
  onCityChange,
  leftOffset = 0,
  onMobileMenuToggle,
}: {
  city: string;
  onCityChange: (city: string) => void;
  leftOffset?: number;
  onMobileMenuToggle?: () => void;
}) {
  const [cityOpen, setCityOpen] = useState(false);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alerts, setAlerts] = useState<AdminAlert[]>([]);
  const [alertsPage, setAlertsPage] = useState(1);
  const [alertsTotalPages, setAlertsTotalPages] = useState(1);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState<string | null>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const alertsRef = useRef<HTMLDivElement>(null);
  const alertsListRef = useRef<HTMLDivElement>(null);
  const path = window.location.pathname.replace(/\/$/, "");
  const title = pageNames[path] ?? (path.startsWith("/rejected-profiles/") ? pageNames["/rejected-profiles"] : path.startsWith("/users/") ? pageNames["/users"] : "Dashboard");

  useEffect(() => {
    if (!alertsOpen) return;
    let active = true;
    setAlertsLoading(true);
    setAlertsError(null);
    getAdminAlerts({ page: alertsPage, limit: 20 })
      .then((result) => {
        if (!active) return;
        if (!result.success) throw new Error(result.message ?? "Notifications could not be loaded");
        const pageAlerts = result.data ?? result.alerts ?? [];
        setAlerts((current) => alertsPage === 1 ? pageAlerts : [...current, ...pageAlerts]);
        setAlertsTotalPages(result.pagination?.totalPages ?? alertsPage);
      })
      .catch((reason: unknown) => {
        if (active) setAlertsError(reason instanceof Error ? reason.message : "Notifications could not be loaded");
      })
      .finally(() => { if (active) setAlertsLoading(false); });
    const closeOutside = (event: PointerEvent) => {
      if (!alertsRef.current?.contains(event.target as Node)) setAlertsOpen(false);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAlertsOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      active = false;
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, [alertsOpen, alertsPage]);

  useEffect(() => {
    const list = alertsListRef.current;
    if (
      alertsOpen &&
      !alertsLoading &&
      alertsPage < alertsTotalPages &&
      list &&
      list.scrollHeight <= list.clientHeight + 40
    ) {
      setAlertsPage((current) => current + 1);
    }
  }, [alertsOpen, alertsLoading, alertsPage, alertsTotalPages, alerts.length]);

  function alertTime(value?: string) {
    if (!value) return "";
    const timestamp = new Date(value).getTime();
    if (!Number.isFinite(timestamp)) return "";
    const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
    const days = Math.floor(hours / 24);
    return `${days} ${days === 1 ? "day" : "days"} ago`;
  }

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!cityRef.current?.contains(event.target as Node)) setCityOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCityOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadProfile = () => {
      if (!sessionStorage.getItem("adminAccessToken")) {
        console.warn("[Admin Profile API] Skipped: adminAccessToken is missing from sessionStorage");
        setProfileLoading(false);
        return;
      }
      setProfileLoading(true);
      getCurrentAdminProfile()
        .then((result) => {
          if (active && result.success) {
            setProfile(result.profile);
            setAvatarFailed(false);
          }
        })
        .catch(() => {
          if (active) setProfile(null);
        })
        .finally(() => {
          if (active) setProfileLoading(false);
        });
    };
    loadProfile();
    window.addEventListener("admin-profile-updated", loadProfile);

    return () => {
      active = false;
      window.removeEventListener("admin-profile-updated", loadProfile);
    };
  }, []);

  return (
    <header
      style={{ left: `${leftOffset === 0 ? 6 : leftOffset}px` }}
      className={`fixed right-0 top-0 z-10 grid min-w-0 grid-cols-[32px_minmax(0,1fr)_44px_44px] items-center gap-x-1.5 gap-y-1 bg-[#faf7f2] px-3 backdrop-blur-[15px] ${path === "/dashboard" ? "h-[96px] grid-rows-[44px_44px]" : "h-[52px] grid-rows-[44px]"} max-[767px]:right-1.5 max-[767px]:top-1.5 max-[767px]:rounded-xl md:flex md:gap-3 md:h-[76px] md:justify-between md:px-4 lg:h-[88px] lg:px-6 xl:px-8`}
    >
      <button
        type="button"
        aria-label="Open navigation menu"
        className="col-start-1 row-start-1 grid h-11 w-8 place-items-center border-0 bg-transparent text-[#343139] md:hidden"
        onClick={onMobileMenuToggle}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-7 w-7"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <h1 className={`col-start-2 row-start-1 m-0 max-w-full truncate font-serif font-bold text-[#252327] md:order-0 md:col-auto md:row-auto md:min-w-[110px] md:flex-1 md:text-left md:text-[22px] lg:text-[27px] text-[18px]`}>
        {title}
      </h1>
      {path === "/dashboard" && (
        <div
          className="location-select-wrap col-span-4 row-start-2 min-w-0 md:order-1 md:ml-0 md:mr-0 md:w-[160px] md:flex-none lg:ml-auto lg:mr-1 lg:w-[210px] xl:mr-2 xl:w-[260px]"
          ref={cityRef}
        >
          <button
            className="flex h-[38px] w-full items-center gap-2 rounded-[10px] border border-[#e1ded9] bg-[#f5f0e9] px-2.5 text-left text-[13px] text-[#343139] md:h-[42px] md:px-3 md:text-[13px] lg:h-[48px] lg:px-4 lg:text-sm"
            type="button"
            aria-haspopup="listbox"
            aria-expanded={cityOpen}
            onClick={() => setCityOpen((open) => !open)}
          >
            <svg
              className="h-[18px] w-[18px] shrink-0 md:h-[18px] md:w-[18px] lg:h-5 lg:w-5"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 21h18M5 21V7h5v14M10 21V3h9v18M7.5 10h.01M7.5 13h.01M7.5 16h.01M13 7h3M13 11h3M13 15h3" />
            </svg>
            <span>{city}</span>
            <svg
              className="ml-auto h-3 w-3 shrink-0 text-[#77737e]"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="m5 7 5 5 5-5" />
            </svg>
          </button>
          {cityOpen && (
            <div
              className="location-menu"
              role="listbox"
              aria-label="Select city"
            >
              {["Bengaluru", "New Delhi", "Mumbai", "Hyderabad"].map(
                (option) => (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={city === option}
                    className={city === option ? "selected" : ""}
                    onClick={() => {
                      onCityChange(option);
                      setCityOpen(false);
                    }}
                  >
                    {option}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      )}
      <div className="relative col-start-3 col-span-2 row-start-1 flex min-w-0 shrink-0 items-center justify-end gap-1 md:order-2 md:col-auto md:row-auto md:ml-0 md:gap-2" ref={alertsRef}>
        <div>
        <button
          className="relative col-start-3 row-start-1 grid h-11 w-11 shrink-0 place-items-center border-0 bg-transparent text-[#28252a] md:h-10 md:w-10 lg:h-11 lg:w-11"
          aria-label="Notifications"
          aria-expanded={alertsOpen}
          aria-haspopup="dialog"
          onClick={() => {
            if (!alertsOpen) {
              setAlerts([]);
              setAlertsPage(1);
              setAlertsTotalPages(1);
            }
            setAlertsOpen((open) => !open);
          }}
        >
          <svg
            className="h-7 w-7 md:h-6 md:w-6 lg:h-[26px] lg:w-[26px]"
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
          </svg>
          <i className="absolute right-[6px] top-[7px] h-[7px] w-[7px] rounded-full bg-[#ff7514]" />
        </button>
        {alertsOpen && (
          <section className="absolute right-0 top-[calc(100%+10px)] z-[70] flex max-h-[min(520px,calc(100vh-88px))] w-[min(400px,calc(100vw-24px))] flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_12px_32px_#1713222b]" role="dialog" aria-label="Notifications">
            <header className="shrink-0 border-b border-[#eeeae5] px-5 py-4">
              <h2 className="m-0 font-serif text-xl text-[#252327]">Notifications</h2>
            </header>
            <div ref={alertsListRef} className="min-h-0 flex-1 scroll-smooth overflow-y-auto overscroll-contain" onScroll={(event) => {
              const element = event.currentTarget;
              if (element.scrollTop + element.clientHeight >= element.scrollHeight - 40 && !alertsLoading && alertsPage < alertsTotalPages) {
                setAlertsPage((current) => current + 1);
              }
            }}>
              {alertsLoading && alerts.length === 0 && (
                <div className="flex flex-col items-center gap-3 px-5 py-8 text-sm text-[#77737e]" role="status" aria-live="polite">
                  <svg className="h-6 w-6 animate-spin text-[#ff7417]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" />
                    <path className="opacity-90" fill="currentColor" d="M12 3a9 9 0 0 1 9 9h-3a6 6 0 0 0-6-6V3Z" />
                  </svg>
                  Loading notifications...
                </div>
              )}
              {alertsError && <p className="px-5 py-4 text-center text-sm text-[#a33b36]">Notifications could not be loaded. {alertsError}</p>}
              {!alertsLoading && !alertsError && alerts.length === 0 && <p className="px-5 py-8 text-center text-sm text-[#77737e]">No notifications to show.</p>}
              {alerts.map((alert) => {
                const heading = alert.title ?? alert.eventType ?? alert.type ?? "Notification";
                const message = alert.message ?? alert.description ?? alert.body ?? alert.details ?? "";
                const timestamp = alert.createdAt ?? alert.timestamp;
                const unread = alert.isRead !== true && alert.read !== true;
                return <article className="relative border-b border-white bg-[#f5f0e9] px-5 py-3.5 pr-9 after:absolute after:bottom-0 after:right-0 after:top-0 after:w-[3px] after:bg-[#ff7417]" key={alert.id}>
                  <p className="m-0 text-sm leading-5 text-[#343139]"><strong className="font-semibold text-[#252327]">{heading}</strong>{message ? <> {message}</> : null}</p>
                  {timestamp && <p className="mb-0 mt-1.5 text-xs text-[#8a9bb3]">{alertTime(timestamp)}</p>}
                  {unread && <i className="absolute right-5 top-5 h-2 w-2 rounded-full bg-[#ff7417]" aria-label="Unread" />}
                </article>;
              })}
              {alertsLoading && alerts.length > 0 && (
                <div className="flex items-center justify-center gap-2 px-5 py-4 text-xs text-[#77737e]" role="status" aria-live="polite">
                  <svg className="h-4 w-4 animate-spin text-[#ff7417]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" />
                    <path className="opacity-90" fill="currentColor" d="M12 3a9 9 0 0 1 9 9h-3a6 6 0 0 0-6-6V3Z" />
                  </svg>
                  Loading more notifications...
                </div>
              )}
            </div>
          </section>
        )}
        </div>
        <button
          className="col-start-4 row-start-1 flex shrink-0 items-center gap-0 border-0 bg-transparent p-0 text-left md:gap-[9px]"
          onClick={() => navigateTo("/settings")}
        >
          {profile?.profilePictureUrl && !avatarFailed ? (
            <img
              className="h-10 w-10 shrink-0 rounded-full bg-[#e8edf8] object-cover md:h-[38px] md:w-[38px] lg:h-10 lg:w-10"
              src={profile.profilePictureUrl}
              alt="Admin profile"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e8edf8] text-xs font-bold text-[#35476a] md:h-[38px] md:w-[38px] md:text-[11px] lg:h-10 lg:w-10">
              {profile?.username?.slice(0, 2).toUpperCase() || "--"}
            </span>
          )}
          <span className="hidden gap-[3px] lg:grid">
            <strong className="text-[13px] font-semibold">
              {profile
                ? profile.role === "superadmin"
                  ? "Super Admin"
                  : profile.role
                : profileLoading
                  ? "Loading..."
                  : "Admin unavailable"}
            </strong>
            <small className="text-[11px] text-[#85828d]">
              {profile?.email ||
                (profileLoading
                  ? "Loading profile..."
                  : "Profile could not load")}
            </small>
          </span>
        </button>
      </div>
    </header>
  );
}
