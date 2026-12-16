import type { DashboardGenderStats } from "../../services/api";

const series = [
  { key: "male", label: "Male User", color: "#4393f8" },
  { key: "female", label: "Female User", color: "#252525" },
  { key: "paidMale", label: "Paid Male", color: "#ff7417" },
  { key: "unpaidMale", label: "Unpaid Male", color: "#00b894" },
] as const;

export function GenderDistribution({
  data,
  loading,
  error,
}: {
  data: DashboardGenderStats["genderStats"] | null;
  loading: boolean;
  error: string | null;
}) {
  const total = data ? series.reduce((sum, item) => sum + data[item.key], 0) : 0;
  let progress = 0;
  const gradient = total > 0
    ? series.map((item) => {
      const next = progress + (data![item.key] / total) * 100;
      const segment = `${item.color} ${progress}% ${next}%`;
      progress = next;
      return segment;
    }).join(", ")
    : "#e9e6e2 0 100%";

  return (
    <section className="panel gender-panel distribution-panel">
      <h2>Gender Distribution</h2>
      {loading ? (
        <div className="grid min-h-[220px] place-items-center text-sm text-[#77737e]">Loading dashboard data…</div>
      ) : error ? (
        <div className="grid min-h-[220px] place-items-center text-center text-sm text-[#77737e]">Gender statistics could not be loaded.</div>
      ) : data ? (
        <>
          <div className="distribution-donut" style={{ background: `conic-gradient(${gradient})` }} role="img" aria-label="Gender and payment distribution from dashboard data" />
          <div className="distribution-legend">
            {series.map((item) => <div key={item.key}><span><i style={{ backgroundColor: item.color }} />{item.label}</span><b>{data[item.key]}</b></div>)}
          </div>
        </>
      ) : (
        <div className="grid min-h-[220px] place-items-center text-sm text-[#77737e]">No gender statistics available.</div>
      )}
    </section>
  );
}
