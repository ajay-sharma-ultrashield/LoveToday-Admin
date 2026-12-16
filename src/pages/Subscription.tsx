import { useState } from "react";
import {
  CustomDateRangeModal,
  getDefaultDateRange,
  type DateRange,
} from "../components/dashboard/CustomDateRangeModal";
import { Pagination } from "../components/common/Pagination";
import {
  getJoiningManagement,
  type JoiningManagementRecord,
  type JoiningManagementResponse,
} from "../services/api";
import { useCachedApi } from "../hooks/useCachedApi";

const dateOptions = ["All", "Today", "Yesterday", "Week", "Monthly", "Yearly", "Custom"];

function joiningDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB");
}

function planName(plan: JoiningManagementRecord["subscriptionPlan"]) {
  if (!plan) return "Free";
  if (typeof plan === "string") return plan;
  return plan.name || plan.title || "Free";
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Subscription() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [dateFilter, setDateFilter] = useState("All");
  const [customDateOpen, setCustomDateOpen] = useState(false);
  const [customRange, setCustomRange] = useState<DateRange>(getDefaultDateRange);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const currentYear = new Date().getFullYear();

  const requestOptions = {
    page,
    limit,
    ...(dateFilter === "Today"
      ? { dateFilter: "today" }
      : dateFilter === "Yesterday"
        ? { dateFilter: "yesterday" }
        : dateFilter === "Week"
          ? { dateFilter: "weekly" }
          : dateFilter === "Monthly"
            ? { dateFilter: "monthly" }
            : dateFilter === "Yearly"
              ? {
                  dateFilter: "custom",
                  startDate: `${currentYear}-01-01`,
                  endDate: `${currentYear}-12-31`,
                }
              : dateFilter === "Custom"
                ? {
                    dateFilter: "custom",
                    startDate: customRange.from,
                    endDate: customRange.to,
                  }
                : {}),
  };
  const cacheKey = `admin-subscription-joining:${JSON.stringify(requestOptions)}`;
  const {
    data: response,
    isLoading: loading,
    error: requestError,
  } = useCachedApi<JoiningManagementResponse>(cacheKey, () =>
    getJoiningManagement(requestOptions),
  );
  const records = response?.data ?? [];
  const total = response?.pagination.total ?? 0;
  const totalPages = Math.max(1, response?.pagination.totalPages ?? 1);
  const error = requestError?.message ?? (response?.success === false ? "Subscription records could not be loaded" : null);

  function exportCsv() {
    const rows = [
      ["Name", "Phone No.", "Plan", "Date", "Source", "Joining Amount"],
      ...records.map((user) => [
        user.name,
        user.phoneNumber,
        planName(user.subscriptionPlan),
        joiningDate(user.joiningDate),
        user.joiningSource,
        String(user.joiningBonusAmount ?? user.joiningAmount),
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "joining-user-details.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <section className="min-w-0 rounded-[10px] border border-[#ece9e5] bg-white p-3 text-[#171322] md:p-5">
      <h2 className="mb-3 mt-0 font-serif text-[15px] font-semibold text-[#252327] md:mb-4 md:text-xl">
        Joining User Details
      </h2>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative flex h-10 items-center gap-2 rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs text-[#343139]">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M7 3v4m10-4v4M3 10h18" />
          </svg>
          <span>Date:</span>
          <select
            className="appearance-none bg-transparent pr-4 text-xs outline-none"
            value={dateFilter}
            onChange={(event) => {
              const value = event.target.value;
              if (value === "Custom") setCustomDateOpen(true);
              else {
                setDateFilter(value);
                setPage(1);
              }
            }}
            aria-label="Filter joining users by date"
          >
            {dateOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <svg className="pointer-events-none absolute right-2 h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="m5 7 5 5 5-5" />
          </svg>
        </label>
        <button
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs font-semibold text-[#f36d13] hover:bg-[#fffaf5] disabled:opacity-45"
          type="button"
          onClick={exportCsv}
          disabled={!records.length}
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />
          </svg>
          Export CSV
        </button>
      </div>

      {customDateOpen && (
        <CustomDateRangeModal
          initialRange={customRange}
          onCancel={() => setCustomDateOpen(false)}
          onApply={(range) => {
            setCustomRange(range);
            setDateFilter("Custom");
            setPage(1);
            setCustomDateOpen(false);
          }}
        />
      )}

      {error && <p className="mb-3 text-sm text-[#a33b36]" role="alert">Joining user details could not be loaded. {error}</p>}

      <div className="table-scroll max-[1100px]:hidden">
        <table className="user-management-table subscription-table">
          <thead>
            <tr>
              <th className="rounded-tl-lg">Photo</th>
              <th>Name</th>
              <th>Phone No.</th>
              <th>Plan</th>
              <th>Date</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td className="py-8 text-center" colSpan={6}>Loading joining user details...</td></tr>}
            {!loading && !error && records.map((user) => (
              <tr key={user.id}>
                <td>
                  {user.profilePictureUrl && !failedPhotos[user.id] ? (
                    <img
                      className="user-photo object-cover"
                      src={user.profilePictureUrl}
                      alt={`${user.name} profile`}
                      onError={() => setFailedPhotos((current) => ({ ...current, [user.id]: true }))}
                    />
                  ) : <span className="user-photo">{initials(user.name)}</span>}
                </td>
                <td>{user.name}</td>
                <td>{user.phoneNumber}</td>
                <td>{planName(user.subscriptionPlan)}</td>
                <td className="whitespace-nowrap">{joiningDate(user.joiningDate)}</td>
                <td className="capitalize">{user.joiningSource}</td>
              </tr>
            ))}
            {!loading && !error && records.length === 0 && (
              <tr><td className="py-8 text-center" colSpan={6}>No joining user records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="hidden min-w-0 gap-2 max-[1100px]:grid min-[768px]:max-[1100px]:grid-cols-2">
        {loading && <p className="users-empty">Loading joining user details…</p>}
        {!loading && !error && records.map((user) => (
          <article className="min-w-0 overflow-hidden rounded-[10px] border border-[#ece9e5] bg-white p-3" key={`mobile-${user.id}`}>
            <div className="grid min-w-0 grid-cols-[68px_minmax(0,1fr)] items-start gap-3">
              <div className="min-w-0 text-center">
                {user.profilePictureUrl && !failedPhotos[user.id] ? (
                  <img
                    className="mx-auto h-10 w-10 rounded-[8px] object-cover"
                    src={user.profilePictureUrl}
                    alt={`${user.name} profile`}
                    onError={() => setFailedPhotos((current) => ({ ...current, [user.id]: true }))}
                  />
                ) : (
                  <span className="mx-auto grid h-10 w-10 place-items-center rounded-[8px] bg-[#f5f0e9] text-[11px] font-bold text-[#746b62]">
                    {initials(user.name)}
                  </span>
                )}
                <strong className="mt-1.5 block break-words text-[12px] font-semibold leading-tight text-[#252327]">
                  {user.name}
                </strong>
              </div>
              <dl className="m-0 grid min-w-0 grid-cols-[72px_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-xs leading-[1.4]">
                <dt className="text-[#5f5b63]">Phone No.</dt>
                <dd className="m-0 min-w-0 break-words text-[#343139]">{user.phoneNumber}</dd>
                <dt className="text-[#5f5b63]">Plan</dt>
                <dd className="m-0 min-w-0 break-words text-[#f36d13]">{planName(user.subscriptionPlan)}</dd>
                <dt className="text-[#5f5b63]">Date</dt>
                <dd className="m-0 min-w-0 whitespace-nowrap text-[#343139]">{joiningDate(user.joiningDate)}</dd>
                <dt className="text-[#5f5b63]">Source</dt>
                <dd className="m-0 min-w-0 break-words capitalize text-[#f36d13]">{user.joiningSource}</dd>
              </dl>
            </div>
          </article>
        ))}
        {!loading && !error && records.length === 0 && (
          <p className="users-empty">No joining user records found.</p>
        )}
      </div>

      <Pagination page={page} pages={totalPages} total={total} pageSize={limit} loading={loading} onChange={setPage} onPageSizeChange={(value) => { setLimit(value); setPage(1); }} itemLabel="users" />
    </section>
  );
}
