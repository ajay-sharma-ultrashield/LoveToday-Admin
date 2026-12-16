import { useEffect, useRef, useState } from "react";
import { GenderDistribution, RegistrationChart } from "../components/dashboard";
import { MetricIcon } from "../components/dashboard/MetricIcon";
import {
  CustomDateRangeModal,
  getDefaultDateRange,
  type DateRange,
} from "../components/dashboard/CustomDateRangeModal";
import { useDashboardFilters } from "../context/DashboardFiltersContext";
import {
  getDashboardSummary,
  getDashboardGenderStats,
  type DashboardGenderStats,
  type DashboardSummaryResponse,
} from "../services/api";
import { navigateTo } from "../utils/helpers";

const apiFilters: Record<string, string> = {
  Today: "today",
  Yesterday: "yesterday",
  Week: "weekly",
  Monthly: "monthly",
  Yearly: "yearly",
  Custom: "custom",
};

function formatDateLabel(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getSummaryDateRange(
  period: string,
  customRange: DateRange,
): DateRange {
  if (period === "Custom") return customRange;
  const today = new Date();
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = new Date(end);
  if (period === "Yesterday") {
    start.setDate(start.getDate() - 1);
    end.setDate(end.getDate() - 1);
  } else if (period === "Week") {
    start.setDate(start.getDate() - 6);
  } else if (period === "Monthly") {
    start.setDate(1);
  } else if (period === "Yearly") {
    start.setMonth(0, 1);
  }
  return { from: toDateKey(start), to: toDateKey(end) };
}

function formatRevenue(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-IN")}`;
  }
}

export function Dashboard() {
  const { city } = useDashboardFilters();
  const [period, setPeriod] = useState("Today");
  const [periodOpen, setPeriodOpen] = useState(false);
  const [customDateOpen, setCustomDateOpen] = useState(false);
  const [customRange, setCustomRange] =
    useState<DateRange>(getDefaultDateRange);
  const [dashboardData, setDashboardData] =
    useState<DashboardGenderStats | null>(null);
  const [summaryData, setSummaryData] =
    useState<DashboardSummaryResponse | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const periodRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setDashboardLoading(true);
    setDashboardError(null);
    setSummaryError(null);
    const dateRange = getSummaryDateRange(period, customRange);

    Promise.allSettled([
      getDashboardGenderStats({
        city,
        filter: apiFilters[period],
        ...(period === "Custom"
          ? { startDate: customRange.from, endDate: customRange.to }
          : {}),
      }),
      getDashboardSummary({
        city,
        startDate: dateRange.from,
        endDate: dateRange.to,
      }),
    ])
      .then(([genderResult, summaryResult]) => {
        if (!active) return;

        if (genderResult.status === "fulfilled" && genderResult.value.success) {
          const result = genderResult.value;
          console.info("[Dashboard API] Request completed", {
            endpoint: "gender stats",
            success: result.success,
            hasGenderStats: Boolean(result.genderStats),
            hasGenderStatsByDate: Boolean(result.genderStatsByDate),
          });
          setDashboardData(result);
        } else {
          const error =
            genderResult.status === "rejected"
              ? genderResult.reason
              : new Error("Gender statistics request was unsuccessful");
          console.error("[Dashboard API] Gender stats request failed", error);
          setDashboardData(null);
          setDashboardError(
            error instanceof Error
              ? error.message
              : "Gender statistics could not be loaded",
          );
        }

        if (
          summaryResult.status === "fulfilled" &&
          summaryResult.value.success
        ) {
          const result = summaryResult.value;
          console.info("[Dashboard API] Request completed", {
            endpoint: "summary stats",
            success: result.success,
            startDate: result.startDate,
            endDate: result.endDate,
            hasSummary: Boolean(result.summary),
          });
          setSummaryData(result);
        } else {
          const error =
            summaryResult.status === "rejected"
              ? summaryResult.reason
              : new Error("Dashboard summary request was unsuccessful");
          console.error("[Dashboard API] Summary stats request failed", error);
          setSummaryData(null);
          setSummaryError(
            error instanceof Error
              ? error.message
              : "Dashboard summary could not be loaded",
          );
        }
        setDashboardLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDashboardError(
          error instanceof Error
            ? error.message
            : "Dashboard data could not be loaded",
        );
        setSummaryError(
          error instanceof Error
            ? error.message
            : "Dashboard data could not be loaded",
        );
        setDashboardLoading(false);
      });
    return () => {
      active = false;
    };
  }, [city, period, customRange.from, customRange.to]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!periodRef.current?.contains(event.target as Node))
        setPeriodOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPeriodOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const stats = dashboardData?.genderStats;
  const summary = summaryData?.summary;
  const totalUsers =
    summary?.totalUsersCount ??
    (stats ? stats.male + stats.female + stats.other : null);
  const metricCards = [
    {
      label: "Revenue",
      value: summary
        ? formatRevenue(summary.revenue.total, summary.revenue.currency)
        : "—",
      icon: "revenue",
    },
    {
      label: "Total Users",
      value: totalUsers === null ? "—" : String(totalUsers),
      icon: "users",
    },
    {
      label: "Total Matches",
      value: summary ? String(summary.totalMatches) : "—",
      icon: "matches",
    },
    {
      label: "Deleted Accounts",
      value: summary ? String(summary.deletedAccountsCount) : "—",
      icon: "deleted",
    },
    {
      label: "Total Male",
      value: stats ? String(stats.male) : "—",
      icon: "male",
    },
    {
      label: "Total Female",
      value: stats ? String(stats.female) : "—",
      icon: "female",
    },
    {
      label: "Paid Male",
      value: stats ? String(stats.paidMale) : "—",
      icon: "paid",
    },
    {
      label: "Unpaid Male",
      value: stats ? String(stats.unpaidMale) : "—",
      icon: "unpaid",
    },
  ];
  const subscriptionMetrics = summary
    ? [
        {
          label: "Retention rate",
          value: summary.subscription.retentionRate,
          color: "#00b894",
        },
        {
          label: "New subscribers",
          value: summary.subscription.newSubscriberPercent,
          color: "#ff7417",
        },
        {
          label: "Cancellation rate",
          value: summary.subscription.cancellationRate,
          color: "#e04343",
        },
      ]
    : [];
  const subscriptionTotal = subscriptionMetrics.reduce(
    (total, item) => total + Math.max(0, item.value),
    0,
  );
  let subscriptionProgress = 0;
  const subscriptionPie = subscriptionTotal
    ? subscriptionMetrics
        .map((item) => {
          const next =
            subscriptionProgress +
            (Math.max(0, item.value) / subscriptionTotal) * 100;
          const segment = `${item.color} ${subscriptionProgress}% ${next}%`;
          subscriptionProgress = next;
          return segment;
        })
        .join(", ")
    : "#e9e6e2 0 100%";

  function exportCsv() {
    const rows = [
      ["City", city],
      ["Filter", dashboardData?.filter ?? apiFilters[period]],
      [
        "Start Date",
        summaryData?.startDate ??
          dashboardData?.startDate ??
          getSummaryDateRange(period, customRange).from,
      ],
      [
        "End Date",
        summaryData?.endDate ??
          dashboardData?.endDate ??
          getSummaryDateRange(period, customRange).to,
      ],
      ["Metric", "Value"],
      ...metricCards.map(({ label, value }) => [label, value]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "dashboard-metrics.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function choosePeriod(option: string) {
    setPeriodOpen(false);
    if (option === "Custom") {
      setCustomDateOpen(true);
      return;
    }
    setCustomDateOpen(false);
    setPeriod(option);
  }

  return (
    <div className="min-w-0">
      <section
        className="mb-[14px] flex flex-wrap items-center gap-2.5 md:mb-[18px] md:gap-3"
        aria-label="Dashboard filters"
      >
        <div className="relative z-[4]" ref={periodRef}>
          <button
            className="inline-flex h-[38px] min-w-[116px] items-center gap-1.5 whitespace-nowrap rounded-[9px] border border-[#e1e4e9] bg-white px-3 text-[11px] text-[#343139] md:h-[42px] md:min-w-[152px] md:gap-2 md:rounded-[10px] md:px-3 md:text-xs"
            type="button"
            aria-haspopup="listbox"
            aria-expanded={periodOpen}
            onClick={() => setPeriodOpen((open) => !open)}
          >
            <svg
              className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 3v4M17 3v4M3 10h18" />
            </svg>
            <span>
              Date:{" "}
              {period === "Custom"
                ? `${formatDateLabel(customRange.from)} - ${formatDateLabel(customRange.to)}`
                : period}
            </span>
            <svg
              className="ml-auto h-3.5 w-3.5 shrink-0 md:h-3.5 md:w-3.5"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="m5 7 5 5 5-5" />
            </svg>
          </button>
          {periodOpen && (
            <div
              className="dashboard-period-menu"
              role="listbox"
              aria-label="Date period"
            >
              {[
                "Today",
                "Yesterday",
                "Week",
                "Monthly",
                "Yearly",
                "Custom",
              ].map((option) => (
                <button
                  key={option}
                  role="option"
                  aria-selected={period === option}
                  className={period === option ? "selected" : ""}
                  type="button"
                  onClick={() => choosePeriod(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          className="inline-flex h-[38px] items-center gap-1.5 rounded-[9px] border border-[#e1e4e9] bg-transparent px-3 text-[11px] font-semibold text-[#f36d13] hover:bg-white md:h-[42px] md:gap-2 md:rounded-[10px] md:px-3.5 md:text-xs"
          type="button"
          onClick={exportCsv}
        >
          <span aria-hidden="true">↓</span> Export CSV
        </button>
      </section>

      {customDateOpen && (
        <CustomDateRangeModal
          initialRange={customRange}
          onCancel={() => setCustomDateOpen(false)}
          onApply={(range) => {
            setCustomRange(range);
            setPeriod("Custom");
            setCustomDateOpen(false);
          }}
        />
      )}

      {(dashboardError || summaryError) && (
        <p className="mb-3 rounded-lg border border-[#f3c8c6] bg-white px-3 py-2 text-xs text-[#a33b36]">
          Dashboard data could not be fully loaded for {city}.{" "}
          {dashboardError || summaryError}
        </p>
      )}

      <section
        className="grid grid-cols-2 gap-2 min-[768px]:grid-cols-2 min-[850px]:grid-cols-4 sm:gap-2.5"
        aria-label="Key metrics"
      >
        {metricCards.map((stat) => (
          <article
            className="relative grid min-h-[104px] content-center gap-2.5 rounded-[12px] border border-[#e1e4e9] bg-white px-4 py-3 md:min-h-[82px] md:gap-2.5 md:rounded-[11px] md:p-3"
            key={stat.label}
          >
            <span className="max-w-[calc(100%-38px)] text-xs leading-4 text-[#77737e] md:text-[11px] md:leading-normal">
              {stat.label}
            </span>
            <MetricIcon
              name={stat.icon}
              tone={
                stat.icon === "paid" || stat.icon === "unpaid"
                  ? "orange"
                  : "dark"
              }
            />
            <strong className="text-xl leading-6 text-[#252327] md:text-lg md:leading-normal">
              {dashboardLoading ? "…" : stat.value}
            </strong>
          </article>
        ))}
      </section>

      <section
        className="mt-[17px] grid min-w-0 gap-4 min-[1000px]:grid-cols-[minmax(0,1.75fr)_minmax(260px,1fr)]"
        aria-label="Analytics"
      >
        <RegistrationChart
          data={dashboardData?.genderStatsByDate ?? null}
          startDate={dashboardData?.startDate}
          endDate={dashboardData?.endDate}
          loading={dashboardLoading}
          error={dashboardError}
        />
        <GenderDistribution
          data={dashboardData?.genderStats ?? null}
          loading={dashboardLoading}
          error={dashboardError}
        />
      </section>

      <section
        className="mt-5 grid min-w-0 gap-4 min-[1000px]:grid-cols-[minmax(300px,.8fr)_minmax(0,1.2fr)]"
        aria-label="Subscription and rejected profile summaries"
      >
        <article className="panel min-h-[355px] rounded-[13px] border border-[#e8e5e0] bg-white p-5 shadow-[0_4px_14px_#1713220c]">
          <div>
            <h2 className="mb-3 font-serif text-lg">
              Subscription Performance
            </h2>
            {summary ? (
              <>
                <div
                  className="mx-auto my-8 h-[140px] w-[140px] rounded-full"
                  style={{ background: `conic-gradient(${subscriptionPie})` }}
                  role="img"
                  aria-label="Subscription performance chart"
                />
                <div className="grid gap-[10px] text-[11px] text-[#77737e]">
                  {subscriptionMetrics.map((item) => (
                    <div
                      className="flex items-center justify-between"
                      key={item.label}
                    >
                      <span className="flex items-center gap-2">
                        <i
                          className="h-[10px] w-[10px] rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.label}
                      </span>
                      <strong className="font-medium text-[#252327]">
                        {item.value}%
                      </strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="m-0 text-sm text-[#77737e]">
                {dashboardLoading
                  ? "Loading dashboard data…"
                  : "Subscription statistics could not be loaded."}
              </p>
            )}
          </div>
        </article>
        <article className="panel min-h-[220px] min-w-0 rounded-[13px] border border-[#e8e5e0] bg-white p-5 shadow-[0_4px_14px_#1713220c]">
          <header className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <h2 className="m-0 font-serif text-lg">Rejected Profiles</h2>
              <span className="rounded-full bg-[#fff0e5] px-2.5 py-1 text-[11px] font-semibold text-[#e9630b]">{summary?.rejectedProfilesCount ?? summaryData?.rejectedProfiles.length ?? 0}</span>
            </div>
            <a
              className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#f36d13] transition-colors hover:bg-[#fff0e5]"
              href="/rejected-profiles"
              onClick={(event) => {
                event.preventDefault();
                navigateTo("/rejected-profiles");
              }}
            >
              View All
            </a>
          </header>
          {summaryData ? (
            summaryData.rejectedProfiles.length ? (
              <div className="mt-4 overflow-hidden rounded-[10px] border border-[#eeeae5]">
                <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,.7fr)_minmax(0,.8fr)] gap-2 bg-[#ff7417] px-3 py-3 text-[11px] font-semibold text-white max-[520px]:hidden">
                  <span>Name</span><span>Phone No.</span><span>DOB</span><span>Actions</span>
                </div>
                {summaryData.rejectedProfiles.slice(0, 5).map((profile) => (
                  <div
                    className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,.7fr)_minmax(0,.8fr)] items-center gap-2 border-b border-[#eeeae5] px-3 py-3.5 text-[12px] last:border-b-0 even:bg-[#faf7f2] hover:bg-[#fff8f2] max-[520px]:grid-cols-2 max-[520px]:gap-x-3 max-[520px]:gap-y-2"
                    key={profile._id}
                  >
                    <span data-label="Name" className="truncate text-[#343139] max-[520px]:before:mr-1 max-[520px]:before:font-semibold max-[520px]:before:text-[#77737e] max-[520px]:before:content-[attr(data-label)]">
                      {profile.name?.trim() ||
                        [profile.firstName, profile.lastName]
                          .filter(Boolean)
                          .join(" ")
                          .trim() ||
                        "Unnamed user"}
                    </span>
                    <span data-label="Phone" className="break-all text-[#77737e] max-[520px]:before:mr-1 max-[520px]:before:font-semibold max-[520px]:before:text-[#77737e] max-[520px]:before:content-[attr(data-label)]">
                      {profile.phoneNumber || "—"}
                    </span>
                    <span data-label="DOB" className="whitespace-nowrap text-[#77737e] max-[520px]:before:mr-1 max-[520px]:before:font-semibold max-[520px]:before:text-[#77737e] max-[520px]:before:content-[attr(data-label)]">
                      {profile.dateOfBirth && !Number.isNaN(new Date(profile.dateOfBirth).getTime())
                        ? new Date(profile.dateOfBirth).toLocaleDateString("en-GB")
                        : "—"}
                    </span>
                    <button className="whitespace-nowrap rounded-md border-0 bg-transparent px-2 py-1 font-semibold text-[#f36d13] hover:bg-[#fff0e5] max-[520px]:justify-self-start" type="button" onClick={() => navigateTo(`/rejected-profiles/${encodeURIComponent(profile._id)}`)}>View Details</button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid min-h-[160px] place-items-center text-[13px] text-[#5f5b63]">
                No rejected profiles
              </div>
            )
          ) : (
            <div className="grid min-h-[160px] place-items-center text-[13px] text-[#5f5b63]">
              {dashboardLoading
                ? "Loading dashboard data…"
                : "Rejected-profile data could not be loaded."}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
