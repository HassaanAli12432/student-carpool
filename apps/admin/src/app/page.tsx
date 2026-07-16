const metrics = [
  { label: "Pending verifications", value: "0" },
  { label: "Active rides", value: "0" },
  { label: "Open incidents", value: "0" },
  { label: "Match rate", value: "--" }
];

export default function AdminHome() {
  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Operations</p>
          <h1>Carpool Campus Admin</h1>
        </div>
        <button type="button">Review Queue</button>
      </header>

      <section className="metricGrid" aria-label="Campus metrics">
        {metrics.map((metric) => (
          <article className="metricCard" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </article>
        ))}
      </section>

      <section className="workArea">
        <div>
          <h2>Verification Queue</h2>
          <p>Student and faculty ID submissions will appear here once the API is connected.</p>
        </div>
      </section>
    </main>
  );
}
