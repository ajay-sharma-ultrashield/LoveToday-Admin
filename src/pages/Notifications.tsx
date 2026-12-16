import { useEffect, useRef, useState } from "react";
import {
  CustomDateRangeModal,
  getDefaultDateRange,
  type DateRange,
} from "../components/dashboard/CustomDateRangeModal";
import { RowsPerPageSelect } from "../components/RowsPerPageSelect";
import {
  createAdminNotification,
  getInactiveReminderMessage,
  getAdminNotifications,
  resendAdminNotification,
  updateInactiveReminderMessage,
  type AdminNotification,
} from "../services/api";
import { useCachedApi } from "../hooks/useCachedApi";

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
}

function targetLabel(notification: AdminNotification) {
  const labels: Record<string, string> = {
    all: "All Users",
    male_unpaid: "Unpaid Male",
    paid_male: "Paid Male",
    female: "Female",
  };
  return (
    notification.userCategories
      .map((category) => labels[category] ?? category)
      .join(", ") || "—"
  );
}

function notificationDate(notification: AdminNotification) {
  return formatDate(notification.sentAt ?? notification.createdAt);
}

type DateFilter =
  | "Today"
  | "Yesterday"
  | "Week"
  | "Monthly"
  | "Yearly"
  | "All"
  | "Custom";

function ResendIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18M19 6v14c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2V6m3 0V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2v2m-6 5v6m4-6v6" />
    </svg>
  );
}

function dateKey(value: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatRangeDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function Notifications() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilter>("All");
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [customDateOpen, setCustomDateOpen] = useState(false);
  const [customRange, setCustomRange] =
    useState<DateRange>(getDefaultDateRange);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderMessage, setReminderMessage] = useState("");
  const [reminderLoading, setReminderLoading] = useState(false);
  const [reminderSaving, setReminderSaving] = useState(false);
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [newUserCategories, setNewUserCategories] = useState<string[]>([]);
  const [creatingNotification, setCreatingNotification] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);
  const dateMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!reminderModalOpen) return;
    let active = true;
    setReminderLoading(true);
    setReminderError(null);
    getInactiveReminderMessage()
      .then((result) => {
        if (!result.success)
          throw new Error("Inactive reminder message could not be loaded");
        if (!active) return;
        setReminderTitle(result.title);
        setReminderMessage(result.message);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setReminderError(
          reason instanceof Error
            ? reason.message
            : "Inactive reminder message could not be loaded",
        );
      })
      .finally(() => {
        if (active) setReminderLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reminderModalOpen]);

  useEffect(() => {
    if (!dateMenuOpen) return;
    function closeOnOutsideClick(event: MouseEvent) {
      if (
        dateMenuRef.current &&
        !dateMenuRef.current.contains(event.target as Node)
      )
        setDateMenuOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setDateMenuOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [dateMenuOpen]);

  const {
    data: response,
    isLoading: loading,
    error: requestError,
    refresh,
  } = useCachedApi(`admin-notifications:sent:${page}:${limit}`, () =>
    getAdminNotifications({ filter: "sent", page, limit }),
  );
  const error = requestError?.message ?? null;

  const notifications = response?.data ?? [];
  const today = new Date();
  const todayDateKey = dateKey(today);
  const filteredNotifications = notifications.filter((notification) => {
    if (dateFilter === "All") return true;
    const key = dateKey(notification.sentAt ?? notification.createdAt);
    if (!key) return false;
    if (dateFilter === "Custom")
      return key >= customRange.from && key <= customRange.to;
    if (dateFilter === "Today") return key === todayDateKey;
    if (dateFilter === "Yesterday") {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      return key === dateKey(yesterday);
    }
    if (dateFilter === "Week") {
      const start = new Date(today);
      start.setDate(start.getDate() - 6);
      return key >= dateKey(start) && key <= todayDateKey;
    }
    if (dateFilter === "Monthly")
      return (
        key.slice(0, 7) === todayDateKey.slice(0, 7) && key <= todayDateKey
      );
    return key.slice(0, 4) === todayDateKey.slice(0, 4) && key <= todayDateKey;
  });
  const pagination = response?.pagination;
  const total = pagination?.total ?? 0;
  const pageCount = pagination?.totalPages ?? Math.ceil(total / limit);
  const first = total ? (page - 1) * limit + 1 : 0;
  const last = Math.min(page * limit, total);

  function exportCsv() {
    const rows = [
      ["Title", "Message", "Status", "Target User", "Recipients", "Created On"],
      ...filteredNotifications.map((notification) => [
        notification.title,
        notification.message,
        notification.status,
        targetLabel(notification),
        String(notification.totalRecipients),
        notificationDate(notification),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = `admin-announcements-${dateFilter.toLowerCase()}-page-${page}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function saveInactiveReminder() {
    setReminderSaving(true);
    setReminderError(null);
    try {
      const result = await updateInactiveReminderMessage(
        reminderTitle,
        reminderMessage,
      );
      if (!result.success)
        throw new Error("Inactive reminder changes could not be saved");
      setReminderTitle(result.title ?? reminderTitle);
      setReminderMessage(result.message ?? reminderMessage);
      setReminderModalOpen(false);
    } catch (reason) {
      setReminderError(
        reason instanceof Error
          ? reason.message
          : "Inactive reminder changes could not be saved",
      );
    } finally {
      setReminderSaving(false);
    }
  }

  function toggleUserCategory(category: string) {
    setNewUserCategories((current) => {
      if (category === "all") return current.includes("all") ? [] : ["all"];
      const withoutAll = current.filter((item) => item !== "all");
      return withoutAll.includes(category)
        ? withoutAll.filter((item) => item !== category)
        : [...withoutAll, category];
    });
  }

  async function sendNewNotification() {
    if (
      !newTitle.trim() ||
      !newMessage.trim() ||
      newUserCategories.length === 0
    )
      return;
    setCreatingNotification(true);
    setCreateError(null);
    try {
      const result = await createAdminNotification({
        title: newTitle.trim(),
        message: newMessage.trim(),
        userCategories: newUserCategories,
      });
      if (!result.success)
        throw new Error(result.message || "Notification could not be sent");
      setCreateModalOpen(false);
      setNewTitle("");
      setNewMessage("");
      setNewUserCategories([]);
      setPage(1);
      if (page === 1) refresh();
    } catch (reason) {
      setCreateError(
        reason instanceof Error
          ? reason.message
          : "Notification could not be sent",
      );
    } finally {
      setCreatingNotification(false);
    }
  }

  async function resendNotification(notification: AdminNotification) {
    setResendingId(notification._id);
    setResendError(null);
    try {
      const result = await resendAdminNotification(
        notification._id,
        notification.userCategories ?? [],
      );
      if (!result.success) {
        throw new Error(result.message || "Notification could not be resent");
      }
      setActionMenuId(null);
      refresh();
    } catch (reason) {
      setActionMenuId(null);
      setResendError(
        reason instanceof Error
          ? reason.message
          : "Notification could not be resent",
      );
    } finally {
      setResendingId(null);
    }
  }

  return (
    <div className="min-w-0">
      <section className="min-w-0 rounded-[13px] border border-[#e8e5e0] bg-white px-2.5 pt-3.5 sm:px-5 md:pt-5">
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2 md:mb-4">
          <h2 className="m-0 font-serif text-[13px] text-[#252327] md:text-xl">
            Sent Announcements
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="h-8 rounded-[9px] border border-[#ff7417] bg-transparent px-2.5 text-[10px] font-semibold text-[#f36d13] hover:bg-[#fff4ed] md:h-9 md:rounded-[10px] md:px-4 md:text-xs"
              type="button"
              onClick={() => setReminderModalOpen(true)}
            >
              Inactive Customize Message
            </button>
            <button
              className="h-8 rounded-[9px] border border-[#ff7417] bg-[#ff7417] px-2.5 text-[10px] font-semibold text-white hover:bg-[#ef690f] md:h-9 md:rounded-[10px] md:px-4 md:text-xs"
              type="button"
              onClick={() => {
                setCreateError(null);
                setCreateModalOpen(true);
              }}
            >
              Create New Notification
            </button>
          </div>
        </header>

        <div className="mb-3 flex min-w-0 flex-wrap items-center gap-2 md:gap-2.5">
          <div className="relative" ref={dateMenuRef}>
            <button
              className="inline-flex h-8 min-w-[112px] items-center gap-1.5 rounded-[9px] border border-[#e1e4e9] bg-white px-2 text-left text-[10px] text-[#343139] md:h-10 md:min-w-[130px] md:gap-2 md:rounded-[10px] md:px-3 md:text-xs"
              type="button"
              aria-haspopup="listbox"
              aria-expanded={dateMenuOpen}
              onClick={() => setDateMenuOpen((open) => !open)}
            >
              <svg
                className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M7 3v4m10-4v4M3 10h18" />
              </svg>
              <span className="whitespace-nowrap">
                Date:{" "}
                {dateFilter === "Custom"
                  ? `${formatRangeDate(customRange.from)} - ${formatRangeDate(customRange.to)}`
                  : dateFilter}
              </span>
              <svg
                className="ml-auto h-3 w-3 shrink-0 md:h-3.5 md:w-3.5"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="m5 7 5 5 5-5" />
              </svg>
            </button>
            {dateMenuOpen && (
              <div
                className="dashboard-period-menu"
                role="listbox"
                aria-label="Filter announcements by date"
              >
                {(
                  [
                    "Today",
                    "Yesterday",
                    "Week",
                    "Monthly",
                    "Yearly",
                    "All",
                    "Custom",
                  ] as DateFilter[]
                ).map((option) => (
                  <button
                    className={dateFilter === option ? "selected" : ""}
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={dateFilter === option}
                    onClick={() => {
                      setDateMenuOpen(false);
                      if (option === "Custom") setCustomDateOpen(true);
                      else setDateFilter(option);
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className="inline-flex h-8 whitespace-nowrap items-center justify-center gap-1.5 rounded-[9px] border border-[#e1e4e9] bg-white px-2.5 text-[10px] font-semibold text-[#f36d13] hover:bg-[#fffaf5] disabled:opacity-45 md:h-10 md:rounded-[10px] md:px-3 md:text-xs"
            type="button"
            onClick={exportCsv}
            disabled={!filteredNotifications.length}
          >
            <svg
              className="h-3 w-3 md:h-3.5 md:w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />
            </svg>
            Export CSV
          </button>
        </div>

        {error && (
          <p className="rounded-lg bg-[#fff4f2] p-3 text-sm text-[#a33b36]">
            Announcements could not be loaded. {error}
          </p>
        )}
        {resendError && (
          <p className="rounded-lg bg-[#fff4f2] p-3 text-sm text-[#a33b36]" role="alert">
            {resendError}
          </p>
        )}

        <div className="hidden overflow-hidden rounded-t-[9px] md:block">
          <table className="notifications-list-table w-full min-w-0 table-fixed border-collapse text-left text-sm">
            <thead className="bg-red-600 text-white">
              <tr>
                <th
                  className="h-[47px] rounded-tl-[8px] px-4"
                  style={{ backgroundColor: "#ff7417", color: "#fff" }}
                >
                  Title
                </th>
                <th
                  className="px-4"
                  style={{ backgroundColor: "#ff7417", color: "#fff" }}
                >
                  Status
                </th>
                <th
                  className="px-4"
                  style={{ backgroundColor: "#ff7417", color: "#fff" }}
                >
                  Target User
                </th>
                <th
                  className="px-4"
                  style={{ backgroundColor: "#ff7417", color: "#fff" }}
                >
                  Created On
                </th>
                <th
                  className="rounded-tr-[8px] px-4 text-center"
                  style={{ backgroundColor: "#ff7417", color: "#fff" }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredNotifications.map((notification, index) => (
                <tr
                  className={`${index % 2 ? "bg-[#f5f0e9]" : "bg-white"} transition-colors hover:bg-[#fff8f2]`}
                  key={notification._id}
                >
                  <td className="px-4 py-4 align-top">
                    <strong className="block break-words font-semibold leading-5 text-[#252327]">
                      {notification.title}
                    </strong>
                    <span className="mt-1.5 block break-words text-[13px] leading-5 text-[#514e57]">
                      {notification.message}
                    </span>
                  </td>
                  <td className="notification-status-cell px-4 py-3.5 font-semibold capitalize text-[#f36d13]">
                    {notification.status}
                  </td>
                  <td className="px-4 py-3.5 text-[#4d4a52]">
                    {targetLabel(notification)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#4d4a52]">
                    {notificationDate(notification)}
                  </td>
                  <td className="relative px-4 py-3.5 text-center">
                    <button
                      className="rounded px-2 py-1 text-xl font-bold leading-none text-[#343139] hover:bg-[#fff0e5]"
                      type="button"
                      aria-label={`Actions for ${notification.title}`}
                      aria-expanded={actionMenuId === notification._id}
                      onClick={() =>
                        setActionMenuId(
                          actionMenuId === notification._id
                            ? null
                            : notification._id,
                        )
                      }
                    >
                      ⋮
                    </button>
                    {actionMenuId === notification._id && (
                      <div className="absolute right-2 top-[calc(100%+2px)] z-30 min-w-[112px] rounded-[10px] border border-[#e8e5e0] bg-white py-1.5 text-left shadow-[0_8px_18px_#1713221f]">
                        <button
                          className="flex h-10 w-full items-center gap-3 border-0 bg-white px-3 text-left text-sm text-[#f36d13] hover:bg-[#fff7f2] disabled:opacity-50"
                          type="button"
                          disabled={resendingId === notification._id}
                          onClick={() => void resendNotification(notification)}
                        >
                          <ResendIcon />
                          {resendingId === notification._id ? "Resending..." : "Resend"}
                        </button>
                        <button
                          className="flex h-10 w-full items-center gap-3 border-0 bg-white px-3 text-left text-sm text-[#ef4444] hover:bg-[#fff4f4]"
                          type="button"
                          onClick={() => setActionMenuId(null)}
                        >
                          <DeleteIcon />
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-2 md:hidden">
          {filteredNotifications.map((notification) => (
            <article
              className="rounded-[9px] bg-[#f5f0e9] p-3"
              key={notification._id}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="m-0 text-sm font-semibold text-[#252327]">
                    {notification.title}
                  </h3>
                  <p className="mb-0 mt-1 text-xs leading-5 text-[#514e57]">
                    {notification.message}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold capitalize text-[#d65d0c]">
                  {notification.status}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-[#514e57]">
                <span>{targetLabel(notification)}</span>
                <span>{notificationDate(notification)}</span>
              </div>
              <button
                className="mt-2 border-0 bg-transparent p-0 text-[11px] font-semibold text-[#d65d0c]"
                type="button"
                onClick={() =>
                  setExpandedId(
                    expandedId === notification._id ? null : notification._id,
                  )
                }
              >
                {expandedId === notification._id
                  ? "Hide recipients"
                  : `${notification.totalRecipients.toLocaleString("en-IN")} recipients`}
              </button>
              <button
                className="ml-4 mt-2 inline-flex items-center gap-1.5 border-0 bg-transparent p-0 text-[11px] font-semibold text-[#f36d13] disabled:opacity-50"
                type="button"
                disabled={resendingId === notification._id}
                onClick={() => void resendNotification(notification)}
              >
                <ResendIcon />
                {resendingId === notification._id ? "Resending..." : "Resend"}
              </button>
            </article>
          ))}
        </div>

        {loading && (
          <p className="py-6 text-center text-sm text-[#77737e]">
            Loading announcements…
          </p>
        )}
        {!loading && !error && filteredNotifications.length === 0 && (
          <p className="py-8 text-center text-sm text-[#77737e]">
            No announcements found for this date range.
          </p>
        )}

        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-[#eeeae5] py-3 max-[767px]:grid-cols-1">
          <div className="flex items-center gap-2 justify-self-start max-[767px]:flex-wrap">
            <button
              className="h-9 rounded-[9px] border border-[#e1e4e9] bg-white px-3 text-xs disabled:opacity-45"
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>
            <RowsPerPageSelect
              value={limit}
              onChange={(value) => {
                setLimit(value);
                setPage(1);
              }}
            />
            <span className="whitespace-nowrap text-xs text-[#343139]">
              {first} – {last} of {total}
            </span>
          </div>
          <div
            className="flex flex-wrap items-center justify-center gap-1.5 max-[767px]:order-3"
            aria-label="Announcement pages"
          >
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(
              (pageNumber) => (
                <button
                  className={`grid h-9 min-w-9 place-items-center rounded-[9px] border px-2 text-xs ${pageNumber === page ? "border-[#ff7417] bg-[#ff7417] font-semibold text-white" : "border-[#e1e4e9] bg-white text-[#343139] hover:bg-[#fff4ed]"}`}
                  type="button"
                  key={pageNumber}
                  aria-current={pageNumber === page ? "page" : undefined}
                  disabled={loading || pageNumber === page}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              ),
            )}
          </div>
          <button
            className="h-9 justify-self-end rounded-[9px] border border-[#ff7417] bg-[#ff7417] px-4 text-xs font-semibold text-white disabled:opacity-45"
            type="button"
            disabled={loading || page >= pageCount}
            onClick={() => setPage((current) => current + 1)}
          >
            Next →
          </button>
        </div>
      </section>
      {reminderModalOpen && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-black/45 p-3"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget)
              setReminderModalOpen(false);
          }}
        >
          <section
            className="w-full max-w-[520px] rounded-[16px] bg-white p-4 shadow-[0_18px_60px_#0003] sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="inactive-reminder-title"
          >
            <header className="mb-5 flex items-center justify-between gap-3">
              <h2
                id="inactive-reminder-title"
                className="m-0 text-[15px] font-semibold text-[#252327] sm:text-base"
              >
                Inactive Customize Message
              </h2>
              <button
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-0 bg-transparent text-2xl leading-none text-[#39363d] hover:bg-[#f4f1ed]"
                type="button"
                aria-label="Close customize message"
                onClick={() => setReminderModalOpen(false)}
              >
                ×
              </button>
            </header>
            <label className="mb-4 grid gap-2 text-xs font-semibold text-[#343139]">
              Notification Title
              <input
                className="notification-form-input h-12 min-w-0 rounded-[11px] border border-transparent bg-[#f5f0e9] px-4 text-sm font-normal text-[#343139] outline-none focus:border-[#ff7417]"
                value={reminderTitle}
                onChange={(event) => setReminderTitle(event.target.value)}
                disabled={reminderLoading || reminderSaving}
              />
            </label>
            <label className="mb-5 grid gap-2 text-xs font-semibold text-[#343139]">
              Notifications Message
              <textarea
                className="notification-form-input min-h-[104px] resize-y rounded-[11px] border border-transparent bg-[#f5f0e9] px-4 py-3 text-sm font-normal leading-5 text-[#343139] outline-none focus:border-[#ff7417]"
                value={reminderMessage}
                onChange={(event) => setReminderMessage(event.target.value)}
                disabled={reminderLoading || reminderSaving}
              />
            </label>
            {reminderLoading && (
              <p className="mb-3 text-center text-xs text-[#77737e]">
                Loading message…
              </p>
            )}
            {reminderError && (
              <p className="mb-3 rounded-lg bg-[#fff4f2] p-2.5 text-xs text-[#a33b36]">
                {reminderError}
              </p>
            )}
            <button
              className="h-[50px] w-full rounded-[11px] border-0 bg-[#ff7417] text-sm font-bold text-white hover:bg-[#ef690f] disabled:cursor-not-allowed disabled:opacity-100"
              type="button"
              onClick={saveInactiveReminder}
              disabled={
                reminderLoading ||
                reminderSaving ||
                !reminderTitle.trim() ||
                !reminderMessage.trim()
              }
            >
              {reminderSaving ? "Saving…" : "Save Changes"}
            </button>
          </section>
        </div>
      )}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-black/45 p-3"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !creatingNotification)
              setCreateModalOpen(false);
          }}
        >
          <section
            className="w-full max-w-[520px] rounded-[16px] bg-white p-6 shadow-[0_18px_60px_#0003]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-notification-title"
          >
            <header className="mb-5 flex items-center justify-between gap-3">
              <h2
                id="create-notification-title"
                className="m-0 text-base font-bold text-[#252327]"
              >
                Create New Notification
              </h2>
              <button
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-0 bg-transparent text-2xl leading-none text-[#fffff] hover:bg-[#f4f1ed]"
                type="button"
                aria-label="Close create notification"
                onClick={() => setCreateModalOpen(false)}
                disabled={creatingNotification}
              >
                ×
              </button>
            </header>
            <label className="mb-4 grid gap-2 text-[14px] font-semibold text-[#343139]">
              Notification Title
              <input
                className="notification-form-input h-12 min-w-0 rounded-[11px] border border-transparent bg-[#f5f0e9] px-4 text-sm font-normal text-[#343139] outline-none placeholder:text-[#85818a] focus:border-[#ff7417]"
                placeholder="Notification Title"
                value={newTitle}
                onChange={(event) => setNewTitle(event.target.value)}
                disabled={creatingNotification}
              />
            </label>
            <label className="mb-5 grid gap-2 text-[14px] font-semibold text-[#343139]">
              Notifications Message
              <textarea
                className="notification-form-input min-h-[108px] resize-y rounded-[11px] border border-transparent bg-[#f5f0e9] px-4 py-3 text-sm font-normal leading-5 text-[#343139] outline-none placeholder:text-[#85818a] focus:border-[#ff7417]"
                placeholder="Write here..."
                value={newMessage}
                onChange={(event) => setNewMessage(event.target.value)}
                disabled={creatingNotification}
              />
            </label>
            <fieldset
              className="mb-5 min-w-0 border-0 p-0"
              disabled={creatingNotification}
            >
              <legend className="mb-1 text-[14px] font-semibold text-[#fffff]">
                Select Users
              </legend>
              <p className="mb-2.5 mt-0 text-sm text-black/70">
                Select users who will receive this notification
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-black/80 font-semibold">
                {[
                  ["all", "All Users"],
                  ["male_unpaid", "Unpaid Male"],
                  ["paid_male", "Paid Male"],
                  ["female", "Female"],
                ].map(([value, label]) => (
                  <label
                    className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap"
                    key={value}
                  >
                    <input
                      className="h-[18px] w-[18px] accent-[#ff7417]"
                      type="checkbox"
                      checked={newUserCategories.includes(value)}
                      onChange={() => toggleUserCategory(value)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            {createError && (
              <p className="mb-3 rounded-lg bg-[#fff4f2] p-2.5 text-xs text-[#a33b36]">
                {createError}
              </p>
            )}
            <button
              className="h-[50px] w-full rounded-[11px] border-0 bg-[#ff7417] text-sm font-semibold text-white hover:bg-[#ef690f] disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              onClick={sendNewNotification}
              disabled={
                creatingNotification ||
                !newTitle.trim() ||
                !newMessage.trim() ||
                newUserCategories.length === 0
              }
            >
              {creatingNotification ? "Sending…" : "Send Now"}
            </button>
          </section>
        </div>
      )}
      {customDateOpen && (
        <CustomDateRangeModal
          initialRange={customRange}
          onCancel={() => setCustomDateOpen(false)}
          onApply={(range) => {
            setCustomRange(range);
            setDateFilter("Custom");
            setCustomDateOpen(false);
          }}
        />
      )}
    </div>
  );
}
