import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  deleteAdminUser,
  getAdminUserActivity,
  getAdminUserProfile,
  getAdminUserReports,
  type AdminUserReport,
  type AdminUserActivity,
  type AdminUserProfile as UserProfileData,
} from "../services/api";
import { formatLocation, navigateTo } from "../utils/helpers";
import { ImagePreview } from "../components/ImagePreview";
import { useCachedApi } from "../hooks/useCachedApi";
import { CustomDateRangeModal, getDefaultDateRange, type DateRange } from "../components/dashboard/CustomDateRangeModal";

function display(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function nameOf(user: UserProfileData) {
  return (
    user.name?.trim() ||
    `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
    "User"
  );
}

function dateOf(value?: string | null, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString(
        "en-IN",
        withTime
          ? {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }
          : { day: "2-digit", month: "2-digit", year: "numeric" },
      );
}

function activityLabel(action: string) {
  return action
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function listNames(values?: Array<string | { name?: string; title?: string }>) {
  return (values ?? [])
    .map((value) =>
      typeof value === "string" ? value : (value.name ?? value.title ?? ""),
    )
    .filter(Boolean);
}

function DetailRows({ rows }: { rows: Array<[string, unknown]> }) {
  return (
    <dl className="m-0 grid grid-cols-[minmax(105px,0.45fr)_minmax(0,1fr)] gap-x-3 gap-y-3 text-[13px]">
      {rows.map(([label, value]) => (
        <div className="contents" key={label}>
          <dt className="text-[#85818a]">{label}</dt>
          <dd className="m-0 break-words text-[#343139]">
            {label === "Status" ? (
              <span
                className={`inline-flex cursor-help items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize shadow-sm transition-colors hover:shadow-md ${String(value).toLowerCase() === "active" ? "border-[#9be5d2] bg-[#e6faf5] text-[#008f70] hover:bg-[#d4f5eb]" : String(value).toLowerCase() === "deleted" ? "border-[#f2b4b4] bg-[#feecec] text-[#d93636] hover:bg-[#fbdada]" : String(value).toLowerCase() === "inactive" ? "border-[#f0d79d] bg-[#fff5df] text-[#a66b00] hover:bg-[#ffedc7]" : "border-[#e1e4e9] bg-[#f5f5f5] text-[#55515a] hover:bg-[#ececec]"}`}
                title={display(value)}
              >
                {display(value)}
              </span>
            ) : (
              display(value)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Card({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-[13px] border border-[#e8e5e0] bg-white p-4 sm:p-5 ${className}`}
    >
      {title && (
        <h2 className="mb-4 mt-0 font-serif text-[17px] text-[#252327]">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

export function UserProfile({ userId }: { userId: string }) {
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const [showAllInterests, setShowAllInterests] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showReports, setShowReports] = useState(() => new URLSearchParams(window.location.search).get("reports") === "1");
  const [reports, setReports] = useState<AdminUserReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [reportDateFilter, setReportDateFilter] = useState("All");
  const [reportDateMenuOpen, setReportDateMenuOpen] = useState(false);
  const reportDateMenuRef = useRef<HTMLDivElement>(null);
  const [reportCustomDateOpen, setReportCustomDateOpen] = useState(false);
  const [reportCustomRange, setReportCustomRange] = useState<DateRange>(getDefaultDateRange);
  useEffect(() => {
    setShowReports(new URLSearchParams(window.location.search).get("reports") === "1");
  }, [userId, window.location.search]);
  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!reportDateMenuRef.current?.contains(event.target as Node)) setReportDateMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setReportDateMenuOpen(false); };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);
  const { data: profileResponse, isLoading: loading, error: profileError } = useCachedApi(
    `admin-user-profile:${userId}`,
    () => getAdminUserProfile(userId),
  );
  const { data: activityResponse, error: activityRequestError } = useCachedApi(
    `admin-user-activity:${userId}`,
    () => getAdminUserActivity(userId),
  );
  const user = profileResponse?.success ? profileResponse.user : null;
  useEffect(() => {
    if (!showReports) return;
    let active = true;
    setReportsLoading(true);
    setReportsError(null);
    getAdminUserReports(userId, 20)
      .then((response) => {
        if (active) {
          setReports(response.reports ?? []);
          if (!response.success) setReportsError("Reported profiles could not be loaded.");
        }
      })
      .catch((reason: unknown) => {
        if (active) setReportsError(reason instanceof Error ? reason.message : "Reported profiles could not be loaded.");
      })
      .finally(() => { if (active) setReportsLoading(false); });
    return () => { active = false; };
  }, [showReports, userId]);
  const activities: AdminUserActivity[] = activityResponse?.success
    ? activityResponse.activities ?? []
    : [];
  const error = profileError?.message ?? (profileResponse && !profileResponse.success ? "User details could not be loaded" : null);
  const activityError = activityRequestError?.message ?? (activityResponse && !activityResponse.success ? "User activity could not be loaded" : null);

  const categories = useMemo(() => {
    const fromSelections = (user?.interestSelections ?? [])
      .flatMap((selection) => selection.categoryIds ?? [])
      .map((item) => item.name)
      .filter((name): name is string => Boolean(name));
    return [
      ...new Set([...listNames(user?.selectedCategories), ...fromSelections]),
    ];
  }, [user]);
  const photos = [
    ...new Set(
      [user?.activeProfilePhoto, ...(user?.profilePhotos ?? [])].filter(
        (photo): photo is string => Boolean(photo),
      ),
    ),
  ];
  const name = user ? nameOf(user) : "User Profile";
  const location =
    user?.location ||
    [user?.city, user?.district, user?.state].filter(Boolean).join(", ");
  const profileStatus = (
    user?.status ||
    (user?.isDeleted ? "deleted" : user?.isBlocked ? "inactive" : "active")
  ).toLowerCase();
  const statusDotColor =
    (user?.isReported || (user?.reportCount ?? 0) > 0)
      ? "bg-[#8b5cf6]"
      : profileStatus === "active"
      ? "bg-[#00b894]"
      : profileStatus === "deleted"
        ? "bg-[#ef4444]"
        : "bg-[#f3a323]";
  const subscription = user?.subscription;
  const plan = user?.plan;
  const returnToReports = new URLSearchParams(window.location.search).get("returnToReports");
  const visibleReports = reports.filter((report) => {
    const reportedAt = new Date(report.reportedAt);
    if (Number.isNaN(reportedAt.getTime()) || reportDateFilter === "All") return true;
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    if (reportDateFilter === "Today") return reportedAt >= start && reportedAt < end;
    if (reportDateFilter === "Yesterday") { start.setDate(start.getDate() - 1); end.setDate(start.getDate() + 1); return reportedAt >= start && reportedAt < end; }
    if (reportDateFilter === "Week") start.setDate(start.getDate() - 7);
    if (reportDateFilter === "Monthly") start.setDate(1);
    if (reportDateFilter === "Yearly") start.setMonth(0, 1);
    if (reportDateFilter === "Custom") {
      const from = new Date(`${reportCustomRange.from}T00:00:00`);
      const to = new Date(`${reportCustomRange.to}T23:59:59.999`);
      return reportedAt >= from && reportedAt <= to;
    }
    return reportedAt >= start && reportedAt <= now;
  });

  function exportReportsCsv() {
    const rows = [
      ["Name", "Timestamp", "Report Type", "Message"],
      ...visibleReports.map((report) => {
        const reporter = report.reporter;
        const reporterName = reporter.name?.trim() || `${reporter.firstName ?? ""} ${reporter.lastName ?? ""}`.trim() || "User";
        return [reporterName, dateOf(report.reportedAt, true), report.reason || "", report.description || ""];
      }),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "reported-profiles.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  if (showReports) {
    return (
      <div className="min-w-0">
        <button className="mb-4 inline-flex items-center rounded-full border-0 bg-transparent px-2.5 py-1.5 text-[13px] font-semibold text-[#f36d13] hover:bg-[#fff0e5]" type="button" onClick={() => { setShowReports(false); navigateTo(`/users/${encodeURIComponent(userId)}`); }}>← &nbsp;User Profile</button>
        <Card title="Reported to this user">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative" ref={reportDateMenuRef}>
              <button className="flex h-10 items-center gap-2 rounded-[9px] border border-[#e1e4e9] bg-white px-3 text-xs text-[#343139] transition-colors hover:bg-[#fffdfb]" type="button" aria-haspopup="listbox" aria-expanded={reportDateMenuOpen} onClick={() => setReportDateMenuOpen((open) => !open)}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18" /></svg>
                <span>Date: {reportDateFilter}</span>
                <svg className="h-3 w-3" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m5 7 5 5 5-5" /></svg>
              </button>
              {reportDateMenuOpen && <div className="absolute left-0 top-[calc(100%+4px)] z-30 max-h-[min(60vh,320px)] min-w-full overflow-y-auto rounded-[10px] border border-[#ece9e5] bg-white py-1 shadow-[0_6px_14px_#17132226]" role="listbox" aria-label="Filter reports by date">
                {["Today", "Yesterday", "Week", "Monthly", "Yearly", "All", "Custom"].map((option) => <button key={option} type="button" role="option" aria-selected={reportDateFilter === option} className={`block h-9 w-full whitespace-nowrap px-3 text-left text-[12px] hover:bg-[#faf7f2] ${reportDateFilter === option ? "font-semibold text-[#f36d13]" : "text-[#45414a]"}`} onClick={() => { setReportDateMenuOpen(false); if (option === "Custom") setReportCustomDateOpen(true); else setReportDateFilter(option); }}>{option}</button>)}
              </div>}
            </div>
            <button className="h-10 rounded-[9px] border border-[#e1e4e9] bg-white px-3 text-xs font-semibold text-[#f36d13] hover:bg-[#fff7f2]" type="button" onClick={exportReportsCsv}>↓ &nbsp;Export CSV</button>
          </div>
          {reportsError && <p className="text-sm text-red-700" role="alert">{reportsError}</p>}
          <div className="overflow-hidden">
            <table className="user-reports-table w-full min-w-0 table-fixed border-separate border-spacing-0 text-left text-xs">
              <thead><tr className="bg-[#ff7417] text-white">{["Photo", "Name", "Timestamp", "Report Type", "Message"].map((heading) => <th key={heading} className="px-4 py-3 first:rounded-tl-lg last:rounded-tr-lg">{heading}</th>)}</tr></thead>
              <tbody>
                {reportsLoading && <tr><td className="py-8 text-center" colSpan={5}>Loading reported profiles…</td></tr>}
                {!reportsLoading && visibleReports.map((report, index) => {
                  const reporter = report.reporter;
                  const reporterId = reporter.id ?? reporter._id;
                  const reporterName = reporter.name?.trim() || `${reporter.firstName ?? ""} ${reporter.lastName ?? ""}`.trim() || "User";
                  return <tr key={report.id} className={`cursor-pointer text-[#77737e] hover:bg-[#fff8f2] ${index % 2 ? "bg-[#fdfbf8]" : "bg-white"}`} onClick={() => reporterId && navigateTo(`/users/${encodeURIComponent(reporterId)}?returnToReports=${encodeURIComponent(userId)}`)}>
                    <td className="px-4 py-3">{reporter.profileImage ? <img className="h-10 w-10 rounded object-cover" src={reporter.profileImage} alt="" /> : <span className="grid h-10 w-10 place-items-center rounded bg-[#fff0e5] text-[#f36d13]">{reporterName[0]}</span>}</td>
                    <td className="px-4 py-3">{reporterName}</td><td className="px-4 py-3">{dateOf(report.reportedAt, true)}</td><td className="px-4 py-3">{report.reason || "—"}</td><td className="px-4 py-3">{report.description || "------"}</td>
                  </tr>;
                })}
              </tbody>
            </table>
            {!reportsLoading && !reportsError && visibleReports.length === 0 && <p className="py-6 text-center text-sm text-[#77737e]">No reports found for this date range.</p>}
          </div>
        </Card>
        {reportCustomDateOpen && <CustomDateRangeModal initialRange={reportCustomRange} onCancel={() => setReportCustomDateOpen(false)} onApply={(range) => { setReportCustomRange(range); setReportDateFilter("Custom"); setReportCustomDateOpen(false); }} />}
      </div>
    );
  }

  async function deleteProfile() {
    if (!window.confirm(`Delete ${name}'s profile permanently?`)) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const result = await deleteAdminUser(userId);
      if (result.success === false)
        throw new Error(result.message || "User profile could not be deleted.");
      navigateTo("/users");
    } catch (reason) {
      setDeleteError(
        reason instanceof Error
          ? reason.message
          : "User profile could not be deleted.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-w-0">
      <button
        className="mb-4 inline-flex items-center rounded-full border-0 bg-transparent px-2.5 py-1.5 text-[13px] font-semibold text-[#f36d13] transition-colors hover:bg-[#fff0e5] hover:no-underline"
        type="button"
        onClick={() => navigateTo(returnToReports ? `/users/${encodeURIComponent(returnToReports)}?reports=1` : "/users")}
      >
        ← &nbsp;User Management
      </button>
      <h1 className="mb-4 mt-0 font-serif text-xl text-[#252327]">
        User Profile
      </h1>
      {loading && (
        <p className="py-8 text-center text-sm text-[#77737e]">
          Loading user details…
        </p>
      )}
      {error && (
        <p className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700">
          User details could not be loaded. {error}
        </p>
      )}
      {!loading && user && (
        <>
          <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(330px,0.75fr)_minmax(0,1.15fr)]">
            <div className="grid min-w-0 gap-4">
              <Card title="">
                <div className="mb-5 flex min-w-0 flex-col items-center gap-4 text-center md:flex-row md:text-left">
                  {user.activeProfilePhoto ? (
                    <button
                      className="shrink-0 rounded-xl border-0 bg-transparent p-0"
                      type="button"
                      onClick={() => setPreviewPhoto(user.activeProfilePhoto!)}
                      aria-label={`View ${name}'s profile photo`}
                    >
                      <img
                        className="h-44 w-44 rounded-xl object-cover cursor-zoom-in md:h-[88px] md:w-[88px]"
                        src={user.activeProfilePhoto}
                        alt={`${name} profile`}
                      />
                    </button>
                  ) : (
                    <span className="grid h-44 w-44 shrink-0 place-items-center rounded-xl bg-[#fff0e5] text-4xl font-semibold text-[#f36d13] md:h-[88px] md:w-[88px] md:text-2xl">
                      {name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-2">
                      <i
                        className={`h-2 w-2 shrink-0 rounded-full ${statusDotColor}`}
                        aria-label={`Status: ${profileStatus}`}
                        title={profileStatus}
                      />
                      <h2 className="m-0 truncate text-lg font-semibold text-[#252327]">
                        {name}
                      </h2>
                    </div>
                    <p className="mb-0 mt-1 text-sm text-[#77737e]">
                      {user.countryCode ? `${user.countryCode} ` : "+91 "}
                      {user.phoneNumber ?? "—"}
                    </p>
                    {/* <span className="mt-2 inline-flex rounded-full bg-green-400 px-2.5 py-1 text-[11px] font-medium capitalize text-black/80 font-semibold">
                      {user.status ?? (user.isDeleted ? "Deleted" : "Active")}
                    </span> */}
                  </div>
                </div>
                <div className="mb-4">
                  <p className="mb-1 text-xs font-semibold text-[#343139]">
                    Short Bio
                  </p>
                  <p className="m-0 break-words text-[13px] leading-5 text-[#77737e]">
                    {display(user.bio)}
                  </p>
                </div>
                <DetailRows
                  rows={[
                    ["Date of Birth", dateOf(user.dateOfBirth)],
                    ["Gender", user.gender],
                    ["Status", profileStatus],
                    ["Height (cm)", user.height],
                    ["Created", dateOf(user.createdAt)],
                    ["Last Active", dateOf(user.lastActiveAt, true)],
                  ]}
                />
                <button
                  className="mt-6 h-10 w-full rounded-[10px] border-0 bg-[#dc4141] text-xs font-semibold text-white transition-colors hover:bg-[#c93636] disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  disabled={deleting}
                  onClick={() => void deleteProfile()}
                >
                  {deleting ? "Deleting…" : "Delete Profile"}
                </button>
                {deleteError && (
                  <p className="mb-0 mt-2 text-xs text-[#a33b36]" role="alert">
                    {deleteError}
                  </p>
                )}
              </Card>
              <Card title="Subscription Details">
                <DetailRows
                  rows={[
                    [
                      "Plan",
                      typeof plan === "string"
                        ? plan
                        : (plan?.name ?? plan?.title ?? "No Plan"),
                    ],
                    ["Status", subscription?.status ?? "N/A"],
                    [
                      "Valid Till",
                      subscription?.validTill ??
                        subscription?.expiresAt ??
                        "N/A",
                    ],
                    [
                      "Total Spend",
                      user.totalSpend == null ? "₹0" : `₹${user.totalSpend}`,
                    ],
                  ]}
                />
              </Card>
            </div>
            <div className="grid min-w-0 gap-4">
              <Card title="User Information">
                <div className="mb-5">
                  <p className="mb-2 text-xs font-semibold text-[#343139]">
                    Location
                  </p>
                  <p className="m-0 rounded-[10px] bg-[#f5f0e9] p-3 text-[13px] text-[#77737e]">
                    {formatLocation(typeof location === "string" ? location : display(location))}
                  </p>
                </div>
                <DetailRows
                  rows={[
                    ["Qualification", user.education],
                    ["Occupation", user.occupation],
                    ["Do you drink?", user.drinkingHabit],
                    ["Do you smoke?", user.smokingHabit],
                    ["Languages", listNames(user.languages).join(", ") || "—"],
                    ["Updated", dateOf(user.updatedAt, true)],
                  ]}
                />

                <div className="mt-5">
                  <h3 className="mb-2 text-xs font-semibold text-[#343139]">
                    Interest Selections
                  </h3>
                  {categories.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {(showAllInterests ? categories : categories.slice(0, 5)).map((category) => (
                        <span
                          key={category}
                          className="rounded-lg bg-[#f5f0e9] px-3 py-2 text-xs text-[#55515a]"
                        >
                          {category}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="m-0 text-xs text-[#85818a]">No Interest Selected</p>
                  )}
                  {categories.length > 5 && (
                    <button
                      className="mt-2 border-0 bg-transparent p-0 text-[10px] font-medium text-[#f36d13] hover:text-[#d95808]"
                      type="button"
                      onClick={() => setShowAllInterests((current) => !current)}
                      aria-expanded={showAllInterests}
                    >
                      {showAllInterests ? "View Less" : "View More"}
                    </button>
                  )}
                </div>
                <div className="mt-5">
                  <h3 className="mb-2 text-xs font-semibold text-[#343139]">
                    Photo Gallery
                  </h3>
                  {photos.length ? (
                    <div className="grid grid-cols-12 gap-2 sm:grid-cols-8">
                      {photos.map((photo) => (
                        <button
                          key={photo}
                          className="overflow-hidden rounded-lg border-0 bg-transparent p-0"
                          type="button"
                          onClick={() => setPreviewPhoto(photo)}
                          aria-label={`View ${name}'s photo`}
                        >
                          <img
                            className="aspect-square w-full cursor-zoom-in rounded-lg object-cover transition-transform hover:scale-[1.03]"
                            src={photo}
                            alt={`${name} gallery`}
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="m-0 text-sm text-[#77737e]">No photos</p>
                  )}
                </div>
              </Card>
              <Card title="Manage reported accounts">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[11px] bg-[#f8f4ef] p-3">
                  <div>
                    <p className="m-0 text-sm font-medium text-[#343139]">
                      Reported By
                    </p>
                    <p className="mb-0 mt-1 text-xs text-[#77737e]">
                      Reported by {user.reportCount ?? 0} users.
                    </p>
                  </div>
                  {(user.reportCount ?? 0) > 0 ? (
                    <button className="rounded-lg border-0 bg-[#ff7417] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e9630b]" type="button" onClick={() => { setShowReports(true); navigateTo(`/users/${encodeURIComponent(userId)}?reports=1`); }}>View Profiles</button>
                  ) : <span className="rounded-lg bg-[#e9e6e2] px-4 py-2 text-xs font-semibold text-[#77737e]">No Reports</span>}
                </div>
              </Card>
            </div>
          </div>
          <Card title="User Log Activity" className="mt-4">
            {activityError && (
              <p className="text-sm text-[#a33b36]">{activityError}</p>
            )}
            {!activityError && (
              <div className="overflow-hidden">
                <table className="user-profile-activity-table w-full min-w-0 table-fixed border-separate border-spacing-0 text-left text-xs">
                  <thead>
                    <tr className="text-white">
                      {[
                        "Timestamp",
                        "Action",
                        "Status",
                        "Device",
                        "Location",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-4 first:rounded-tl-lg last:rounded-tr-lg"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activities.map((activity, index) => (
                      <tr
                        key={activity.id}
                        className={index % 2 ? "bg-[#f5f0e9]" : "bg-white"}
                      >
                        <td className="px-4 py-3">
                          {dateOf(activity.timestamp, true)}
                        </td>
                        <td className="px-4 py-3">
                          {activityLabel(activity.action)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-md border border-[#00b894] px-2 py-1 text-[#00a27f]">
                            {activityLabel(activity.status)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {display(activity.device)}
                        </td>
                        <td className="px-4 py-3">
                          {formatLocation(activity.location)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {activities.length === 0 && (
                  <p className="py-6 text-center text-sm text-[#77737e]">
                    No activity found.
                  </p>
                )}
              </div>
            )}
          </Card>
        </>
      )}
      {previewPhoto && (
        <ImagePreview
          src={previewPhoto}
          alt={`${name} enlarged photo`}
          onClose={() => setPreviewPhoto(null)}
        />
      )}
    </div>
  );
}
