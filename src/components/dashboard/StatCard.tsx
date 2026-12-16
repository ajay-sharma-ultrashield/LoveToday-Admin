export function StatCard({
  label,
  value,
  change,
  icon,
  tone,
}: {
  label: string;
  value: string;
  change: string;
  icon: string;
  tone: string;
}) {
  return (
    <article className="stat-card">
      <span className={`stat-icon stat-icon--${tone}`}>{icon}</span>
      <span className="stat-change">↗ {change}</span>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>compared to last month</small>
    </article>
  );
}
