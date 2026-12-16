import type { DashboardGenderStats } from "../../services/api";

const series = [
  { key: "male", name: "Male User", color: "#4393f8", dash: "" },
  { key: "female", name: "Female User", color: "#252525", dash: "" },
  { key: "other", name: "Other", color: "#9b94a3", dash: "4 4" },
  { key: "paidMale", name: "Paid Male", color: "#ff7417", dash: "" },
  { key: "unpaidMale", name: "Unpaid Male", color: "#00b894", dash: "7 5" },
] as const;

function smoothPath(points: Array<[number, number]>) {
  if (points.length < 2) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const prev = points[i - 1] ?? points[i];
    const current = points[i];
    const next = points[i + 1];
    const after = points[i + 2] ?? next;
    const c1x = current[0] + (next[0] - prev[0]) / 6;
    const c1y = current[1] + (next[1] - prev[1]) / 6;
    const c2x = next[0] - (after[0] - current[0]) / 6;
    const c2y = next[1] - (after[1] - current[1]) / 6;
    d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${next[0]} ${next[1]}`;
  }
  return d;
}

export function RegistrationChart({
  data,
  startDate,
  endDate,
  loading,
  error,
}: {
  data: DashboardGenderStats["genderStatsByDate"] | null;
  startDate?: string;
  endDate?: string;
  loading: boolean;
  error: string | null;
}) {
  const records = data ? [...data].sort((a, b) => a.date.localeCompare(b.date)) : [];
  const maxValue = Math.max(1, ...records.flatMap((record) => series.map((item) => record[item.key])));

  return (
    <section className="panel chart-panel registration-panel">
      <h2>User Registrations</h2>
      {loading ? (
        <div className="grid min-h-[280px] place-items-center text-sm text-[#77737e]">Loading dashboard data…</div>
      ) : error ? (
        <div className="grid min-h-[280px] place-items-center text-center text-sm text-[#77737e]">Registration data could not be loaded.</div>
      ) : records.length ? (
        <>
          <div className="registration-legend" aria-label="Chart legend">
            {series.map((item) => <span key={item.name}><i style={{ borderColor: item.color, borderTopStyle: item.dash ? "dashed" : "solid" }} />{item.name}</span>)}
          </div>
          <div className="registration-plot">
            <span className="registration-y registration-y-top">{maxValue}</span>
            <span className="registration-y registration-y-bottom">0</span>
            <svg viewBox="0 0 600 230" preserveAspectRatio="none" role="img" aria-label={`User registrations from ${startDate ?? records[0].date} to ${endDate ?? records[records.length - 1].date}`}>
              <defs>
                {series.map((item) => (
                  <linearGradient key={item.key} id={`reg-fill-${item.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={item.color} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={item.color} stopOpacity="0" />
                  </linearGradient>
                ))}
              </defs>
              {[55, 105, 155, 205].map((y) => <line key={y} x1="45" x2="590" y1={y} y2={y} stroke="#e5e8ec" strokeWidth="1" />)}
              {series.map((item, seriesIndex) => {
                const coords = records.map((record, index) => {
                  const x = records.length === 1 ? 317.5 : 45 + index * (545 / (records.length - 1));
                  const y = 205 - (record[item.key] / maxValue) * 150;
                  return [x, y] as [number, number];
                });
                const line = smoothPath(coords);
                if (!line) return null;
                const area = `${line} L ${coords[coords.length - 1][0]} 205 L ${coords[0][0]} 205 Z`;
                const dashed = Boolean(item.dash);
                return (
                  <g key={item.name}>
                    <path className="reg-area" d={area} fill={`url(#reg-fill-${item.key})`} style={{ animationDelay: `${seriesIndex * 0.08}s` }} />
                    <path
                      className={dashed ? "reg-line-dash" : "reg-line"}
                      d={line}
                      fill="none"
                      stroke={item.color}
                      strokeWidth={2.4}
                      strokeDasharray={dashed ? item.dash : undefined}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={dashed ? undefined : 1}
                      style={{ animationDelay: `${seriesIndex * 0.08}s` }}
                    />
                  </g>
                );
              })}
            </svg>
            <span className="registration-year">{startDate ?? records[0].date} – {endDate ?? records[records.length - 1].date}</span>
          </div>
        </>
      ) : (
        <div className="grid min-h-[280px] place-items-center text-sm text-[#77737e]">No registration data available.</div>
      )}
    </section>
  );
}
