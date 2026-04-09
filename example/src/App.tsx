import { useQuery, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import { useState } from "react";

type Period = "1h" | "24h" | "7d" | "30d" | "90d";

function App() {
  const [period, setPeriod] = useState<Period>("24h");
  const data = useQuery(api.functions.dashboard, { period });
  const trackEvent = useAction(api.functions.trackEvent);
  const syncStats = useAction(api.functions.syncStats);

  const [syncing, setSyncing] = useState(false);
  const [tracking, setTracking] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncStats({ period });
    } finally {
      setSyncing(false);
    }
  };

  const handleTrack = async () => {
    setTracking(true);
    try {
      await trackEvent({
        eventName: "demo_click",
        url: "/demo",
        data: { source: "example-app", ts: Date.now() },
      });
    } finally {
      setTracking(false);
    }
  };

  return (
    <div style={{ fontFamily: "system-ui", padding: 32, maxWidth: 900, margin: "0 auto" }}>
      <h1>convex-umami — live dashboard</h1>
      <p style={{ color: "#666" }}>
        Stats pulled from Umami → cached in Convex → rendered reactively.
      </p>

      <div style={{ display: "flex", gap: 12, margin: "24px 0" }}>
        <select value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
          <option value="1h">Last hour</option>
          <option value="24h">Last 24h</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>
        <button onClick={handleSync} disabled={syncing}>
          {syncing ? "Syncing..." : "Sync now"}
        </button>
        <button onClick={handleTrack} disabled={tracking}>
          {tracking ? "Tracking..." : "Track demo event"}
        </button>
      </div>

      {data === undefined ? (
        <p>Loading…</p>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card label="Pageviews" value={data.pageviews} />
            <Card label="Visitors" value={data.visitors} />
          </div>

          <Section title="Top pages" rows={data.topPages.map((p) => [p.url, p.views])} />
          <Section
            title="Top referrers"
            rows={data.topReferrers.map((r) => [r.referrer || "(direct)", r.views])}
          />
          <Section
            title="Top events"
            rows={data.topEvents.map((e) => [e.eventName, e.count])}
          />
        </>
      )}
    </div>
  );
}

function Card({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ padding: 20, border: "1px solid #eee", borderRadius: 8 }}>
      <div style={{ color: "#888", fontSize: 12, textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 600 }}>{value.toLocaleString()}</div>
    </div>
  );
}

function Section({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <div style={{ marginTop: 32 }}>
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p style={{ color: "#888" }}>No data yet. Click "Sync now".</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {rows.map(([label, count]) => (
              <tr key={label}>
                <td style={{ padding: 6, borderBottom: "1px solid #f0f0f0" }}>{label}</td>
                <td style={{ padding: 6, textAlign: "right", borderBottom: "1px solid #f0f0f0" }}>
                  {count.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
