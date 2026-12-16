import { useEffect, useMemo, useRef, useState } from "react";
import {
  getPendingProfileVerifications,
  type PendingProfileVerification,
  type PendingProfileVerificationsResponse,
} from "../services/api";
import {
  CustomDateRangeModal,
  getDefaultDateRange,
  type DateRange,
} from "../components/dashboard/CustomDateRangeModal";
import { RowsPerPageSelect } from "../components/RowsPerPageSelect";
import { formatLocation, INDIAN_STATES, navigateTo } from "../utils/helpers";
import { useCachedApi } from "../hooks/useCachedApi";

const dateOptions = [
  "Today",
  "Yesterday",
  "Week",
  "Monthly",
  "Yearly",
  "All",
  "Custom",
];
const sortOptions = ["All", "Name", "City", "District"];

function Dropdown({
  label,
  value,
  options,
  icon,
  wideOptions = false,
  formatOption,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  icon: "date" | "sort" | "filter" | "location";
  wideOptions?: boolean;
  formatOption?: (value: string) => string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button
        className="flex h-10 items-center gap-2 rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs text-[#343139] hover:bg-[#fffdfb]"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          {icon === "date" ? (
            <>
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 3v4m10-4v4M3 10h18" />
            </>
          ) : icon === "location" ? (
            <>
              <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </>
          ) : icon === "filter" ? (
            <path d="M4 6h16M7 12h10m-7 6h4" />
          ) : (
            <path d="M4 6h16M4 12h11M4 18h6" />
          )}
        </svg>
        <span>
          {label}: {formatOption?.(value) ?? value}
        </span>
        <svg
          className="h-3.5 w-3.5"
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
          className={`hide-scrollbar absolute left-0 top-[calc(100%+4px)] z-30 ${wideOptions ? "min-w-[min(336px,calc(100vw-32px))]" : "min-w-full"} max-h-[min(60vh,420px)] overflow-y-auto scroll-smooth rounded-[10px] border border-[#ece9e5] bg-white py-1 shadow-[0_6px_14px_#17132226]`}
          role="listbox"
          aria-label={label}
        >
          {options.map((option) => (
            <button
              key={option}
              className={`block h-12 w-full whitespace-nowrap px-3 text-left text-sm hover:bg-[#faf7f2] ${value === option ? "font-semibold text-[#f36d13]" : "text-[#45414a]"}`}
              type="button"
              role="option"
              aria-selected={value === option}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {formatOption?.(option) ?? option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function getName(user: PendingProfileVerification) {
  return (
    user.name?.trim() ||
    `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
    "—"
  );
}
function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB");
}
function isInDateRange(value: string | undefined, filter: string) {
  if (filter === "All" || filter === "Custom" || !value) return true;
  const date = new Date(value);
  const now = new Date();
  if (Number.isNaN(date.getTime())) return false;
  if (filter === "Yearly") return date.getFullYear() === now.getFullYear();
  if (filter === "Monthly")
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (filter === "Yesterday") {
    start.setDate(start.getDate() - 1);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return date >= start && date < end;
  }
  start.setDate(start.getDate() - (filter === "Today" ? 0 : 7));
  return date >= start;
}

export function RejectedProfile() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [dateFilter, setDateFilter] = useState("All");
  const [customDateOpen, setCustomDateOpen] = useState(false);
  const [customRange, setCustomRange] =
    useState<DateRange>(getDefaultDateRange);
  const [sortBy, setSortBy] = useState("All");
  const [selectedState, setSelectedState] = useState("All");
  const currentYear = new Date().getFullYear();
  const requestOptions = {
    page,
    limit,
    ...(selectedState !== "All" ? { state: selectedState } : {}),
    ...(sortBy === "Name" || sortBy === "City" || sortBy === "District"
      ? { sortBy: sortBy.toLowerCase(), sortOrder: "asc" }
      : {}),
    ...(dateFilter === "Yearly"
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
  const cacheKey = `admin-rejected-profiles:${JSON.stringify(requestOptions)}`;
  const {
    data: response,
    isLoading: loading,
    error: requestError,
  } = useCachedApi<PendingProfileVerificationsResponse>(cacheKey, () =>
    getPendingProfileVerifications(requestOptions),
  );
  const error = requestError?.message ?? null;

  const profiles = useMemo(() => {
    const result = (response?.data ?? []).filter((user) =>
      isInDateRange(user.createdAt, dateFilter) &&
      (selectedState === "All" || formatLocation(user.state) === selectedState),
    );
    const sortValue = (user: PendingProfileVerification) => {
      if (sortBy === "Name") return getName(user);
      if (sortBy === "City") return formatLocation(user.city);
      if (sortBy === "District") return formatLocation(user.district);
      return "";
    };
    return sortBy === "All"
      ? result
      : [...result].sort((a, b) => sortValue(a).localeCompare(sortValue(b)));
  }, [response?.data, dateFilter, sortBy, selectedState]);

  const stateOptions = ["All", ...[...INDIAN_STATES].sort((a, b) => a.localeCompare(b))];

  function exportCsv() {
    const rows = [
      ["Name", "Phone No.", "DOB", "Gender", "Attempt"],
      ...profiles.map((user) => [
        getName(user),
        user.phoneNumber ?? "",
        formatDate(user.dateOfBirth),
        user.gender ?? "",
        String(
          user.verificationAttemptCount ?? user.verification?.attemptCount ?? 0,
        ),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    link.download = "rejected-profiles.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const totalPages = Math.max(1, response?.pagination.totalPages ?? 1);
  const total = response?.pagination.total ?? 0;
  const pageNumbers: Array<number | "ellipsis-start" | "ellipsis-end"> =
    totalPages <= 7
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : page <= 4
        ? [1, 2, 3, 4, 5, "ellipsis-end", totalPages]
        : page >= totalPages - 3
          ? [
              1,
              "ellipsis-start",
              totalPages - 4,
              totalPages - 3,
              totalPages - 2,
              totalPages - 1,
              totalPages,
            ]
          : [
              1,
              "ellipsis-start",
              page - 1,
              page,
              page + 1,
              "ellipsis-end",
              totalPages,
            ];

  return (
    <section className="min-w-0 rounded-[10px] border border-[#ece9e5] bg-white p-3 md:p-5">
      <h2 className="mb-3 mt-0 font-serif text-[15px] font-semibold text-[#252327] md:mb-4 md:text-xl">
        Rejected User Profile
      </h2>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Dropdown
          label="Date"
          value={dateFilter}
          options={dateOptions}
          icon="date"
          onChange={(value) => {
            if (value === "Custom") setCustomDateOpen(true);
            else {
              setDateFilter(value);
              setPage(1);
            }
          }}
        />
        <Dropdown
          label="State"
          value={selectedState}
          options={stateOptions}
          icon="location"
          wideOptions
          formatOption={formatLocation}
          onChange={(value) => {
            setSelectedState(value);
            setPage(1);
          }}
        />
        <Dropdown
          label="Sort By"
          value={sortBy}
          options={sortOptions}
          icon="sort"
          onChange={(value) => {
            setSortBy(value);
            setPage(1);
          }}
        />
        <button
          className="flex h-10 items-center rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-xs font-semibold text-[#f36d13] hover:bg-[#fffaf5] disabled:opacity-50"
          type="button"
          onClick={exportCsv}
          disabled={!profiles.length}
        >
          ↓&nbsp; Export CSV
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
      {error && (
        <p className="py-4 text-center text-sm text-[#a33b36]">
          Profiles could not be loaded. {error}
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
              <th>Attempt</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="py-8 text-center" colSpan={10}>
                  Loading profiles…
                </td>
              </tr>
            )}
            {!loading &&
              !error &&
              profiles.map((user) => {
                const attempt =
                  user.verificationAttemptCount ??
                  user.verification?.attemptCount ??
                  0;
                const photo =
                  user.activeProfilePhoto || user.profilePhotos?.[0];
                return (
                  <tr key={user._id}>
                    <td>
                      {photo ? (
                        <img
                          className="user-photo h-10 w-14 rounded-[7px] object-cover"
                          src={photo}
                          alt={`${getName(user)} profile`}
                        />
                      ) : (
                        <span className="user-photo">—</span>
                      )}
                    </td>
                    <td>{getName(user)}</td>
                    <td>{user.phoneNumber ?? "—"}</td>
                    <td>{formatDate(user.dateOfBirth)}</td>
                    <td>{user.gender ?? "—"}</td>
                    <td>{formatLocation(user.city)}</td>
                    <td>{formatLocation(user.district)}</td>
                    <td>{formatLocation(user.state)}</td>
                    <td>{attempt} attempt</td>
                    <td>
                      <button
                        className="user-details-button grid h-8 w-8 place-items-center rounded-md"
                        type="button"
                        aria-label={`View ${getName(user)} details`}
                        onClick={() =>
                          navigateTo(
                            `/rejected-profiles/${encodeURIComponent(user.userId ?? user._id)}`,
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
      </div>
      <div className="hidden gap-2 max-[1100px]:grid min-[768px]:max-[1100px]:grid-cols-2">
        {profiles.map((user) => {
          const name = getName(user);
          const attempt =
            user.verificationAttemptCount ??
            user.verification?.attemptCount ??
            0;
          const photo = user.activeProfilePhoto || user.profilePhotos?.[0];
          const verificationStatus =
            user.verificationStatus || user.verification?.status || "Rejected";
          return (
            <article
              className="rounded-[10px] bg-[#f5f0e9] p-3"
              key={`mobile-${user._id}`}
            >
              <div className="grid min-w-0 grid-cols-[100px_minmax(0,1fr)] items-start gap-3">
                <div className="min-w-0 text-center">
                {photo ? (
                  <img
                    className="mx-auto h-24 w-24 rounded-[12px] object-cover"
                    src={photo}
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
                      .toUpperCase() || "—"}
                  </span>
                )}
                  <strong className="mt-2 block break-words text-[13px] font-semibold leading-tight text-[#252327]">
                    {name}
                  </strong>
                  <span className="mt-1 flex items-center justify-center gap-1.5 text-xs capitalize text-[#5b5760]">
                    <i className={`h-2 w-2 shrink-0 rounded-full ${verificationStatus.toLowerCase() === "rejected" ? "bg-[#ef4444]" : "bg-[#f3a323]"}`} />
                    {verificationStatus}
                  </span>
                </div>
                <dl className="m-0 grid min-w-0 grid-cols-[58px_minmax(0,1fr)] gap-x-2 gap-y-2 text-xs leading-[1.4]">
                  <dt className="text-[#5f5b63]">Phone No.</dt>
                  <dd className="m-0 break-words text-[#343139]">{user.phoneNumber ?? "—"}</dd>
                  <dt className="text-[#5f5b63]">DOB</dt>
                  <dd className="m-0 whitespace-nowrap text-[#343139]">{formatDate(user.dateOfBirth)}</dd>
                  <dt className="text-[#5f5b63]">City</dt>
                  <dd className="m-0 whitespace-nowrap text-[#343139]">{formatLocation(user.city)}</dd>
                  <dt className="text-[#5f5b63]">District</dt>
                  <dd className="m-0 break-normal text-[#343139]">{formatLocation(user.district)}</dd>
                  <dt className="text-[#5f5b63]">State</dt>
                  <dd className="m-0 break-words text-[#343139]">{formatLocation(user.state)}</dd>
                  <dt className="text-[#5f5b63]">Gender</dt>
                  <dd className="m-0 capitalize text-[#343139]">{user.gender ?? "—"}</dd>
                  <dt className="text-[#5f5b63]">Attempt</dt>
                  <dd className="m-0 text-[#343139]">{attempt} attempt</dd>
                </dl>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  className="grid h-9 w-9 place-items-center rounded-[8px] border border-[#ffd2b5] bg-white text-[#f36d13] transition-colors hover:bg-[#fff7f2]"
                  type="button"
                  aria-label={`View ${getName(user)} details`}
                  onClick={() =>
                    navigateTo(
                      `/rejected-profiles/${encodeURIComponent(user.userId ?? user._id)}`,
                    )
                  }
                >
                  <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>
                </button>
              </div>
            </article>
          );
        })}
        {loading && <p className="users-empty">Loading profiles…</p>}
        {!loading && !error && !profiles.length && (
          <p className="users-empty">No rejected profiles found.</p>
        )}
      </div>
      {!loading && !error && !profiles.length && (
        <p className="py-8 text-center text-sm text-[#77737e]">
          No rejected profiles found.
        </p>
      )}
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-[#eeeae5] py-3 max-[767px]:grid-cols-1">
        <div className="flex items-center gap-2 justify-self-start max-[767px]:flex-wrap">
          <button
            className="h-9 rounded-[9px] border border-[#e1e4e9] bg-white px-4 text-xs disabled:opacity-45"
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
            {total
              ? `${(page - 1) * limit + 1} – ${Math.min(page * limit, total)} of ${total}`
              : "0 profiles"}
          </span>
        </div>
        <div
          className="flex flex-wrap items-center justify-center gap-1.5 max-[767px]:order-3"
          aria-label="Profile pages"
        >
          {pageNumbers.map((number) =>
            number === "ellipsis-start" || number === "ellipsis-end" ? (
              <span
                className="grid h-9 min-w-7 place-items-center px-1 text-xs text-[#77737e]"
                key={number}
              >
                …
              </span>
            ) : (
              <button
                className={`grid h-9 min-w-9 place-items-center rounded-[9px] border px-2 text-xs ${number === page ? "border-[#ff7417] bg-[#ff7417] font-semibold text-white" : "border-[#e1e4e9] bg-white text-[#343139] hover:bg-[#fff4ed]"}`}
                type="button"
                key={number}
                aria-current={number === page ? "page" : undefined}
                disabled={loading || number === page}
                onClick={() => setPage(number)}
              >
                {number}
              </button>
            ),
          )}
        </div>
        <button
          className="h-9 justify-self-end rounded-[9px] border border-[#ff7417] bg-[#ff7417] px-4 text-xs font-semibold text-white disabled:opacity-45 max-[767px]:justify-self-start"
          type="button"
          disabled={loading || page >= totalPages}
          onClick={() => setPage((current) => current + 1)}
        >
          Next →
        </button>
      </div>
    </section>
  );
}
