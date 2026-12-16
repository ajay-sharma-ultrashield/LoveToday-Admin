import { useEffect, useRef, useState } from "react";
import { getAdminUsers, type AdminUser } from "../services/api";
import {
  CustomDateRangeModal,
  getDefaultDateRange,
  type DateRange,
} from "../components/dashboard/CustomDateRangeModal";
import { RowsPerPageSelect } from "../components/RowsPerPageSelect";
import type { ReactNode } from "react";
import { formatLocation, INDIAN_STATES, navigateTo } from "../utils/helpers";
import { useCachedApi } from "../hooks/useCachedApi";

function FilterDropdown({
  label,
  value,
  options,
  icon,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  icon: "date" | "category" | "sort" | "filter";
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [ref]);

  const icons: Record<typeof icon, ReactNode> = {
    date: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 10h18" />
      </>
    ),
    category: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-1a6 6 0 0 1 12 0v1m3-11a3 3 0 0 1 0 6m0 1a5 5 0 0 1 3 4v1" />
      </>
    ),
    sort: (
      <>
        <path d="M4 6h16M4 12h11M4 18h6" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M7 12h10m-7 6h4" />
      </>
    ),
  };

  return (
    <div
      className="relative w-full min-w-0 xl:w-auto xl:min-w-0 xl:flex-[0_1_auto]"
      ref={ref}
    >
      <button
        className="flex h-10 w-full min-w-0 items-center gap-1.5 rounded-[9px] border border-[#e1e4e9] bg-white px-2.5 text-left text-xs text-[#343139] hover:bg-[#fffdfb] md:h-9 md:gap-1.5 md:rounded-[9px] md:px-2.5 md:text-[11px] xl:gap-1 xl:px-2 xl:text-[10px]"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <svg
          className="h-4 w-4 shrink-0 md:h-4 md:w-4 xl:h-3.5 xl:w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {icons[icon]}
        </svg>
        <span className="min-w-0 truncate">
          {label}: {value}
        </span>
        <svg
          className="ml-auto h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 xl:h-3 xl:w-3"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="m5 7 5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div
          className="absolute left-0 top-[calc(100%+4px)] z-30 max-h-[min(60vh,320px)] min-w-full overflow-y-auto rounded-[10px] border border-[#ece9e5] bg-white py-1 shadow-[0_6px_14px_#17132226]"
          role="listbox"
          aria-label={label}
        >
          {options.map((option) => (
            <button
              key={option}
              type="button"
              role="option"
              aria-selected={value === option}
              className={`block h-9 w-full whitespace-nowrap px-3 text-left text-[12px] hover:bg-[#faf7f2] ${value === option ? "font-semibold text-[#f36d13]" : "text-[#45414a]"}`}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function getUserName(user: AdminUser) {
  return (
    user.name?.trim() ||
    `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
    "—"
  );
}

function getUserStatus(user: AdminUser) {
  return (
    user.status ||
    (user.isDeleted ? "deleted" : user.isBlocked ? "inactive" : "active")
  ).toLowerCase();
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB");
}

export function UserManagement() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [state, setState] = useState("All");
  const [sortBy, setSortBy] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [customDateOpen, setCustomDateOpen] = useState(false);
  const [customRange, setCustomRange] = useState<DateRange>(getDefaultDateRange);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const apiDateFilters: Record<string, string> = {
    Today: "today",
    Yesterday: "yesterday",
    Week: "weekly",
    Monthly: "monthly",
    Yearly: "custom",
    Custom: "custom",
  };
  const apiStatuses: Record<string, string> = {
    Active: "active",
    Inactive: "inactive",
    Deleted: "deleted",
    Reported: "reported",
    "High Risk": "high_risk",
  };
  const apiSort: Record<string, { sortBy: string; sortOrder: string }> = {
    "Created At": { sortBy: "createdAt", sortOrder: "desc" },
    Name: { sortBy: "name", sortOrder: "asc" },
    City: { sortBy: "city", sortOrder: "asc" },
    District: { sortBy: "district", sortOrder: "asc" },
    "Last Active": { sortBy: "lastActiveAt", sortOrder: "desc" },
  };
  const currentYear = new Date().getFullYear();
  const requestOptions = {
    page,
    limit,
    userCategory:
      {
        All: "all",
        "Paid Male": "paid_male",
        "Unpaid Male": "unpaid_male",
        Female: "female",
      }[category] ?? "all",
    status: apiStatuses[status],
    state: state === "All" ? undefined : state,
    dateFilter: apiDateFilters[dateFilter],
    ...(dateFilter === "Yearly"
      ? { startDate: `${currentYear}-01-01`, endDate: `${currentYear}-12-31` }
      : dateFilter === "Custom"
        ? { startDate: customRange.from, endDate: customRange.to }
        : {}),
    ...apiSort[sortBy],
    search,
  };
  const cacheKey = `admin-users:${JSON.stringify(requestOptions)}`;
  const {
    data: response,
    isLoading: loading,
    error: requestError,
  } = useCachedApi(cacheKey, () => getAdminUsers(requestOptions));
  const error = requestError?.message ?? null;

  const filteredUsers = response?.data ?? [];

  function exportCsv() {
    const rows = [
      ["Name", "Phone No.", "DOB", "Gender", "Status"],
      ...filteredUsers.map((user) => [
        getUserName(user),
        user.phoneNumber ?? "",
        formatDate(user.dateOfBirth),
        user.gender ?? "",
        getUserStatus(user),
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
    link.download = "user-management.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const stats = response?.stats;
  const totalPages = Math.max(1, response?.pagination.totalPages ?? 1);
  const totalUsers = response?.pagination.total ?? 0;
  const firstUserNumber = totalUsers === 0 ? 0 : (page - 1) * limit + 1;
  const lastUserNumber = Math.min(page * limit, totalUsers);
  const pageNumbers = totalPages <= 7
    ? Array.from({ length: totalPages }, (_, index) => index + 1)
    : page <= 4
      ? [1, 2, 3, 4, 5, totalPages]
      : page >= totalPages - 3
        ? [1, totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
        : [1, page - 1, page, page + 1, totalPages];

  return (
    <div className="min-w-0 space-y-4">
      <section
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
        aria-label="User account summary"
      >
        {[
          { label: "Active Users", value: stats?.totalActive },
          { label: "Inactive Users", value: stats?.totalInactive },
          { label: "Deleted Users", value: stats?.totalDeleted },
        ].map((item) => (
          <article
            className="grid min-h-[96px] content-center gap-2 rounded-[10px] border border-[#e2e5e9] bg-white p-3 md:min-h-[98px] md:gap-2.5 md:rounded-xl md:p-4"
            key={item.label}
          >
            <span className="text-xs text-[#77737e] md:text-xs">
              {item.label}
            </span>
            <strong className="text-xl leading-none text-[#252327] md:text-2xl">
              {loading ? "…" : (item.value ?? "—")}
            </strong>
          </article>
        ))}
      </section>

      <section className="min-w-0 rounded-[13px] border border-[#e8e5e0] bg-white px-2.5 pt-3.5 sm:px-5 md:pt-5">
        <h2 className="mb-3 mt-0 font-serif text-[13px] text-[#252327] md:mb-4 md:text-xl">
          Verified User Profile
        </h2>
        <div className="mb-4 grid min-w-0 grid-cols-2 items-center gap-2 xl:flex xl:flex-nowrap xl:gap-1">
          <FilterDropdown
            label="Date"
            value={dateFilter}
            icon="date"
            options={[
              "Today",
              "Yesterday",
              "Week",
              "Monthly",
              "Yearly",
              "All",
              "Custom",
            ]}
            onChange={(value) => {
              setPage(1);
              if (value === "Custom") setCustomDateOpen(true);
              else setDateFilter(value);
            }}
          />
          <FilterDropdown
            label="User Category"
            value={category}
            icon="category"
            options={["All", "Paid Male", "Unpaid Male", "Female"]}
            onChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
          />
          <FilterDropdown
            label="State"
            value={state}
            icon="filter"
            options={["All", ...INDIAN_STATES]}
            onChange={(value) => {
              setState(value);
              setPage(1);
            }}
          />
          <FilterDropdown
            label="Sort By"
            value={sortBy}
            icon="sort"
            options={[
              "All",
              "Created At",
              "Name",
              "City",
              "District",
              "Last Active",
            ]}
            onChange={(value) => {
              setSortBy(value);
              setPage(1);
            }}
          />
          <FilterDropdown
            label="Use Filter"
            value={status}
            icon="filter"
            options={[
              "All",
              "Active",
              "Inactive",
              "Deleted",
              "Reported",
              "High Risk",
            ]}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
          <div className="col-span-2 flex min-w-0 items-center gap-2 xl:contents">
            <label className="mb-0 min-w-0 flex-1 xl:min-w-[110px]">
              <span className="sr-only">Search users</span>
              <input
                className="user-search-input box-border h-11 w-full rounded-[9px] border border-[#e1e4e9] bg-white px-3 text-sm outline-none focus:border-[#ff7514] md:h-9 md:rounded-[9px] md:px-2.5 md:text-[11px] xl:h-9 xl:px-2 xl:text-[10px]"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  if (page !== 1) setPage(1);
                }}
                placeholder="Search by name or phone number"
              />
            </label>
            <button
              className="h-11 shrink-0 whitespace-nowrap rounded-[9px] border border-[#e1e4e9] bg-white px-3 text-xs font-semibold text-[#f36d13] hover:bg-[#fffaf5] md:h-9 md:rounded-[9px] md:px-2.5 md:text-[11px] xl:px-2 xl:text-[10px]"
              type="button"
              onClick={exportCsv}
            >
              ↓ Export CSV
            </button>
          </div>
          <div className="hidden">
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs text-[#55515a]">
              <span aria-hidden="true">▣</span>
              <span>Date:</span>
              <select
                className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value)}
                aria-label="Date filter"
              >
                <option>All</option>
                <option>Today</option>
                <option>This month</option>
              </select>
            </label>
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs text-[#55515a]">
              <span aria-hidden="true">♧</span>
              <span>User Category:</span>
              <select
                className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setPage(1);
                }}
                aria-label="User category"
              >
                <option>All</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </label>
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs text-[#55515a]">
              <span aria-hidden="true">☰</span>
              <span>Sort By:</span>
              <select
                className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort users"
              >
                <option>All</option>
                <option>Name</option>
                <option>Date of birth</option>
              </select>
            </label>
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs text-[#55515a]">
              <span aria-hidden="true">⚑</span>
              <span>Status:</span>
              <select
                className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                aria-label="Filter by status"
              >
                <option>All</option>
                <option>Active</option>
                <option>Inactive</option>
                <option>Deleted</option>
              </select>
            </label>
            <button
              className="h-10 rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs font-semibold text-[#f36d13] hover:bg-[#fffaf5]"
              type="button"
              onClick={exportCsv}
            >
              <span aria-hidden="true">↓</span> Export CSV
            </button>
          </div>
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

        {error && (
          <p className="py-4 text-center text-sm text-[#a33b36]">
            Users could not be loaded. {error}
          </p>
        )}
        <div className="table-scroll user-table-scroll max-[1100px]:hidden">
          <table className="user-management-table user-listing-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Phone No.</th>
                <th>DOB</th>
                <th>Gender</th>
                <th>City</th>
                <th>District</th>
                <th>State</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => {
                const name = getUserName(user);
                const userStatus = getUserStatus(user);
                const statusDotColor = (user.isReported || (user.reportCount ?? 0) > 0)
                  ? "bg-[#8b5cf6]"
                  : userStatus === "active" ? "bg-[#00b894]" : userStatus === "deleted" ? "bg-[#ef4444]" : "bg-[#f3a323]";
                return (
                  <tr key={user._id}>
                    <td>
                      {user.activeProfilePhoto ? (
                        <img
                          className="user-photo object-cover"
                          src={user.activeProfilePhoto}
                          alt={`${name} profile`}
                        />
                      ) : (
                        <span className="user-photo">
                          {name
                            .split(" ")
                            .filter(Boolean)
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      )}
                    </td>
                    <td>{name}</td>
                    <td>{user.phoneNumber ?? "—"}</td>
                    <td>{formatDate(user.dateOfBirth)}</td>
                    <td>
                      {user.gender
                        ? user.gender[0].toUpperCase() + user.gender.slice(1)
                        : "—"}
                    </td>
                    <td>{formatLocation(user.city)}</td>
                    <td>{formatLocation(user.district)}</td>
                    <td>{formatLocation(user.state)}</td>
                    <td>
                      <span className={`user-status user-status-${userStatus}`}>
                        <i className={statusDotColor} />
                        {userStatus[0]?.toUpperCase() + userStatus.slice(1)}
                      </span>
                    </td>
                    <td>
                      <button
                        className="user-details-button grid h-8 w-8 place-items-center rounded-md"
                        type="button"
                        aria-label={`View ${name} details`}
                        onClick={() =>
                          navigateTo(
                            `/users/${encodeURIComponent(user.userId ?? user._id)}`,
                          )
                        }
                      >
                        <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {loading && <p className="users-empty">Loading users…</p>}
          {!loading && !error && filteredUsers.length === 0 && (
            <p className="users-empty">No users match those filters.</p>
          )}
        </div>

        <div className="hidden gap-2 max-[1100px]:grid min-[768px]:max-[1100px]:grid-cols-2">
          {filteredUsers.map((user) => {
            const name = getUserName(user);
            const userStatus = getUserStatus(user);
            const statusDotColor = (user.isReported || (user.reportCount ?? 0) > 0)
              ? "bg-[#8b5cf6]"
              : userStatus === "active" ? "bg-[#00b894]" : userStatus === "deleted" ? "bg-[#ef4444]" : "bg-[#f3a323]";
            return (
              <article
                className="rounded-[10px] bg-[#f5f0e9] p-3"
                key={`mobile-${user._id}`}
              >
                <div className="grid min-w-0 grid-cols-[100px_minmax(0,1fr)] items-start gap-3">
                  <div className="min-w-0 text-center">
                  {user.activeProfilePhoto ? (
                    <img
                      className="mx-auto h-24 w-24 rounded-[12px] object-cover"
                      src={user.activeProfilePhoto}
                      alt={`${name} profile`}
                    />
                  ) : (
                    <span className="mx-auto grid h-24 w-24 place-items-center rounded-[12px] bg-white text-xl font-bold text-[#746b62]">
                      {name
                        .split(" ")
                        .filter(Boolean)
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                  )}
                    <strong className="mt-2 block break-words text-[13px] font-semibold leading-tight text-[#252327]">
                      {name}
                    </strong>
                    
                    <span className="mt-1 flex items-center justify-center gap-1.5 text-xs capitalize text-[#5b5760]">
                      <i className={`h-2 w-2 shrink-0 rounded-full ${statusDotColor}`} />
                      {userStatus}
                    </span>
                  </div>
                  <dl className="m-0 grid min-w-0 grid-cols-[58px_minmax(0,1fr)] gap-x-2 gap-y-2 text-xs leading-[1.4]">
                  <dt className="text-[#5f5b63]">Phone No.</dt>
                  <dd className="m-0 break-words text-[#343139]">
                    {user.phoneNumber ?? "—"}
                  </dd>
                  <dt className="text-[#5f5b63]">DOB</dt>
                  <dd className="m-0 whitespace-nowrap text-[#343139]">
                    {formatDate(user.dateOfBirth)}
                  </dd>
                  <dt className="text-[#5f5b63]">City</dt>
                  <dd className="m-0 whitespace-nowrap text-[#343139]">
                    {formatLocation(user.city)}
                  </dd>
                  <dt className="text-[#5f5b63]">District</dt>
                  <dd className="m-0 break-normal text-[#343139]">
                    {formatLocation(user.district)}
                  </dd>
                  <dt className="text-[#5f5b63]">State</dt>
                  <dd className="m-0 whitespace-nowrap text-[#343139]">
                    {formatLocation(user.state)}
                  </dd>
                  <dt className="text-[#5f5b63]">Gender</dt>
                  <dd className="m-0 capitalize text-[#343139]">{user.gender || "—"}</dd>
                </dl>
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    className="grid h-9 w-9 place-items-center rounded-[8px] border border-[#ffd2b5] bg-white text-[#f36d13] transition-colors hover:bg-[#fff7f2]"
                    type="button"
                    aria-label={`View ${name} details`}
                    title="View details"
                    onClick={() =>
                      navigateTo(
                        `/users/${encodeURIComponent(user.userId ?? user._id)}`,
                      )
                    }
                  >
                    <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>
                  </button>
                </div>
              </article>
            );
          })}
          {loading && <p className="users-empty">Loading users…</p>}
          {!loading && !error && filteredUsers.length === 0 && (
            <p className="users-empty">No users match those filters.</p>
          )}
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-[#eeeae5] py-4 max-[767px]:grid-cols-1">
          <div className="flex items-center gap-3 justify-self-start max-[767px]:flex-wrap">
            <button
              className="h-[38px] rounded-[9px] border border-[#e1e4e9] bg-white px-4 text-[13px] text-[#343139] disabled:cursor-not-allowed disabled:opacity-45"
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
            <span className="whitespace-nowrap text-[13px] text-[#343139]">
              {firstUserNumber} – {lastUserNumber} of {totalUsers}
            </span>
          </div>

          <nav
            className="flex items-center justify-center gap-2 max-[767px]:order-3"
            aria-label="User list pages"
          >
            {pageNumbers.map((pageNumber, index) => (
              <span
                className="flex items-center gap-2"
                key={`${pageNumber}-${index}`}
              >
                {index === 1 && pageNumber - pageNumbers[0] > 1 && (
                  <span className="px-0.5 text-sm text-[#77737e]">…</span>
                )}
                {index === pageNumbers.length - 1 &&
                  pageNumber - pageNumbers[index - 1] > 1 && (
                    <span className="px-0.5 text-sm text-[#77737e]">…</span>
                  )}
                <button
                  className={`h-[37px] min-w-[37px] rounded-[9px] border px-2 text-[13px] ${page === pageNumber ? "border-[#ff7417] bg-[#ff7417] font-semibold text-white" : "border-[#e1e4e9] bg-white text-[#343139] hover:bg-[#faf7f2]"}`}
                  type="button"
                  disabled={loading}
                  aria-current={page === pageNumber ? "page" : undefined}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              </span>
            ))}
          </nav>

          <button
            className="inline-flex h-[38px] items-center justify-center gap-2 justify-self-end rounded-[9px] border border-[#ff7417] bg-[#ff7417] px-5 text-[13px] font-semibold text-white hover:bg-[#ef690f] disabled:cursor-not-allowed disabled:opacity-45"
            type="button"
            disabled={loading || page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="hidden">
          <span>
            {response
              ? `Page ${response.pagination.page} of ${totalPages} · ${response.pagination.total} users`
              : ""}
          </span>
          <div className="flex gap-2">
            <button
              className="rounded-lg border border-[#e1e4e9] bg-white px-3 py-2 disabled:opacity-40"
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>
            <button
              className="rounded-lg border border-[#e1e4e9] bg-white px-3 py-2 disabled:opacity-40"
              type="button"
              disabled={loading || page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
