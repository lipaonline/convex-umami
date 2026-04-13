import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect, useCallback } from "react";

type Period = "1h" | "24h" | "7d" | "30d" | "90d";

function tomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}
function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export default function Dashboard() {
  const [period, setPeriod] = useState<Period>("24h");
  const data = useQuery(api.functions.dashboard, { period });

  const syncStats = useAction(api.functions.syncStats);
  const getActiveVisitors = useAction(api.functions.getActiveVisitors);
  const getFunnel = useAction(api.functions.getFunnel);
  const getGoals = useAction(api.functions.getGoals);
  const getRevenue = useAction(api.functions.getRevenue);
  const getJourney = useAction(api.functions.getJourney);
  const getUTM = useAction(api.functions.getUTM);
  const getRecentSessions = useAction(api.functions.getRecentSessions);
  const fetchSocialAnalytics = useAction(api.social.fetchSocialAnalytics);

  const [syncing, setSyncing] = useState(false);
  const [postAnalytics, setPostAnalytics] = useState<any>(null);
  const [loadingPost, setLoadingPost] = useState(false);
  const [activeVisitors, setActiveVisitors] = useState<number | null>(null);
  const [funnel, setFunnel] = useState<any[] | null>(null);
  const [goals, setGoals] = useState<any[] | null>(null);
  const [revenue, setRevenue] = useState<any>(null);
  const [journey, setJourney] = useState<any[] | null>(null);
  const [utm, setUtm] = useState<any>(null);
  const [sessions, setSessions] = useState<any>(null);
  const [loadingSection, setLoadingSection] = useState<string | null>(null);

  const refreshActiveVisitors = useCallback(async () => {
    try {
      const result = await getActiveVisitors({});
      setActiveVisitors(typeof result === "number" ? result : (result as any)?.visitors ?? 0);
    } catch { /* ignore */ }
  }, [getActiveVisitors]);

  useEffect(() => {
    refreshActiveVisitors();
    const interval = setInterval(refreshActiveVisitors, 30000);
    return () => clearInterval(interval);
  }, [refreshActiveVisitors]);

  const handleSync = async () => {
    setSyncing(true);
    try { await syncStats({ period }); } finally { setSyncing(false); }
  };

  const loadActiveVisitors = async () => {
    try {
      const result = await getActiveVisitors({});
      console.log("[activeVisitors] result:", JSON.stringify(result));
      setActiveVisitors(typeof result === "number" ? result : (result as any)?.visitors ?? (result as any)?.x ?? 0);
    } catch (e) {
      console.error("[activeVisitors] error:", e);
      setActiveVisitors(0);
    }
  };

  const [reportError, setReportError] = useState<string | null>(null);
  const load = async (key: string, fn: () => Promise<any>, setter: (v: any) => void) => {
    setLoadingSection(key);
    setReportError(null);
    try {
      const result = await fn();
      console.log(`[${key}] result:`, JSON.stringify(result));
      setter(result);
    } catch (e: any) {
      console.error(`[${key}] error:`, e);
      setReportError(`${key}: ${e.message || e}`);
    } finally {
      setLoadingSection(null);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Analytics Dashboard</h1>
        <p className="subtitle">
          Real-time data from <strong>convex-umami</strong> — cached queries are reactive, reports load on demand.
        </p>
      </div>

      <div className="dashboard-controls">
        <select value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
          <option value="1h">Last hour</option>
          <option value="24h">Last 24h</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>
        <button className="btn btn-primary" onClick={handleSync} disabled={syncing}>
          {syncing ? "Syncing..." : "Sync now"}
        </button>
        <span className="active-visitors-badge">
          Active visitors: {activeVisitors !== null ? activeVisitors : "..."}
        </span>
      </div>

      {data === undefined ? (
        <p className="loading">Loading cached stats...</p>
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label="Pageviews" value={data.pageviews} />
            <StatCard label="Visitors" value={data.visitors} />
          </div>
          <div className="tables-grid">
            <TableSection title="Top Pages" rows={data.topPages.map((p) => [p.url, p.views])} />
            <TableSection title="Top Referrers" rows={data.topReferrers.map((r) => [r.referrer || "(direct)", r.views])} />
            <TableSection title="Top Events" rows={data.topEvents.map((e) => [e.eventName, e.count])} />
          </div>
        </>
      )}

      {/* Social Posts (convex-zernio) */}
      <h2 className="section-title">Social Media (convex-zernio)</h2>
      <div className="social-section">
        <a
          href="https://www.linkedin.com/posts/lipaonline_convex-analytics-umami-share-7449350337179602944-ZlTE"
          target="_blank"
          rel="noopener"
          className="featured-post"
        >
          <div className="featured-post-image">
            <img
              src="https://media.licdn.com/dms/image/v2/D4D10AQHjeSEiFlI7Xg/image-shrink_1280/B4DZ2FoqZpHwAc-/0/1776063522826?e=2147483647&v=beta&t=iGaAqF-CCWRbn5UZ84B0udehUVDas-7tHVulRL-2l1A"
              alt="convex-umami launch post"
            />
          </div>
          <div className="featured-post-body">
            <div className="featured-post-meta">
              <span className="social-post-platforms">linkedin</span>
              <span className="social-post-status status-published">published</span>
            </div>
            <p className="featured-post-text">
              I just built convex-umami — an open-source Convex component that brings
              Umami analytics directly into your app with reactive queries and server-side tracking.
            </p>
            <div className="featured-post-footer">
              <span className="social-post-date">April 13, 2026</span>
              <span className="featured-post-cta">View on LinkedIn {"\u2192"}</span>
            </div>
          </div>
        </a>

        {/* Post analytics */}
        <div className="post-analytics-section">
          <button
            className="btn btn-small btn-secondary"
            onClick={async (e) => {
              e.preventDefault();
              setLoadingPost(true);
              try {
                const result = await fetchSocialAnalytics({ zernioPostId: "69dc90dcab841231fe188f84" });
                setPostAnalytics(result);
              } finally {
                setLoadingPost(false);
              }
            }}
            disabled={loadingPost}
          >
            {loadingPost ? "Loading..." : postAnalytics ? "Refresh analytics" : "Load post analytics"}
          </button>

          {postAnalytics && (
            <div className="post-analytics-grid">
              <PostMetric label="Impressions" value={postAnalytics.analytics?.impressions ?? 0} />
              <PostMetric label="Likes" value={postAnalytics.analytics?.likes ?? 0} />
              <PostMetric label="Comments" value={postAnalytics.analytics?.comments ?? 0} />
              <PostMetric label="Shares" value={postAnalytics.analytics?.shares ?? 0} />
              <PostMetric label="Clicks" value={postAnalytics.analytics?.clicks ?? 0} />
              <PostMetric label="Engagement" value={`${((postAnalytics.analytics?.engagementRate ?? 0) * 100).toFixed(1)}%`} />
            </div>
          )}
        </div>

        <p className="social-section-note">
          Posts are managed via <strong>convex-zernio</strong> with UTM tracking.
          Traffic from this post appears in Top Referrers and UTM reports above.
        </p>
      </div>

      {/* Reports */}
      {reportError && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 8, padding: 12, margin: "16px 0", fontSize: 13, color: "#991b1b" }}>
          Error: {reportError}
        </div>
      )}
      <h2 className="section-title">Reports (on-demand)</h2>
      <div className="reports-grid">

        {/* Funnel */}
        <ReportCard title="Funnel Analysis" description="Home -> Product -> Cart -> Checkout -> Confirmation"
          onLoad={() => load("funnel", () => getFunnel({ startDate: daysAgo(30), endDate: tomorrowStr(), urls: ["/", "/product/*", "/cart", "/checkout", "/confirmation"], window: 60 }), setFunnel)}
          loading={loadingSection === "funnel"} hasData={funnel !== null}>
          {funnel && <FunnelViz steps={funnel} />}
        </ReportCard>

        {/* Goals */}
        <ReportCard title="Goals" description="Track progress: product views, add-to-carts, purchases"
          onLoad={() => load("goals", () => getGoals({ startDate: daysAgo(30), endDate: tomorrowStr(), goals: [{ type: "event", value: "product_view", goal: 100 }, { type: "event", value: "add_to_cart", goal: 50 }, { type: "event", value: "purchase", goal: 20 }] }), setGoals)}
          loading={loadingSection === "goals"} hasData={goals !== null}>
          {goals && <GoalsViz goals={goals} />}
        </ReportCard>

        {/* Revenue */}
        <ReportCard title="Revenue" description="Revenue from tracked purchases (USD)"
          onLoad={() => load("revenue", () => getRevenue({ startDate: daysAgo(30), endDate: tomorrowStr(), currency: "USD" }), setRevenue)}
          loading={loadingSection === "revenue"} hasData={revenue !== null}>
          {revenue && <RevenueViz data={revenue} />}
        </ReportCard>

        {/* Journey */}
        <ReportCard title="User Journey" description="Most common navigation paths (5 steps)"
          onLoad={() => load("journey", () => getJourney({ startDate: daysAgo(30), endDate: tomorrowStr(), steps: 5 }), setJourney)}
          loading={loadingSection === "journey"} hasData={journey !== null}>
          {journey && <JourneyViz paths={journey} />}
        </ReportCard>

        {/* Sessions */}
        {/* UTM */}
        <ReportCard title="UTM Campaigns" description="Track social campaigns via UTM parameters"
          onLoad={() => load("utm", () => getUTM({ startDate: daysAgo(30), endDate: tomorrowStr() }), setUtm)}
          loading={loadingSection === "utm"} hasData={utm !== null}>
          {utm && <UTMViz data={utm} />}
        </ReportCard>

        {/* Sessions */}
        <ReportCard title="Recent Sessions" description="Last 24h visitor sessions"
          onLoad={() => load("sessions", () => getRecentSessions({ startAt: Date.now() - 86400000, endAt: Date.now() }), setSessions)}
          loading={loadingSection === "sessions"} hasData={sessions !== null}>
          {sessions && <SessionsViz data={sessions} />}
        </ReportCard>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stat card
// ---------------------------------------------------------------------------

function PostMetric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="post-metric">
      <div className="post-metric-value">{typeof value === "number" ? value.toLocaleString() : value}</div>
      <div className="post-metric-label">{label}</div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value.toLocaleString()}</div>
    </div>
  );
}

function TableSection({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <div className="table-section">
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p className="empty">No data yet. Click "Sync now".</p>
      ) : (
        <table><tbody>
          {rows.map(([label, count]) => (
            <tr key={label}>
              <td>{label}</td>
              <td className="num">{count.toLocaleString()}</td>
            </tr>
          ))}
        </tbody></table>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Report card wrapper
// ---------------------------------------------------------------------------

function ReportCard({ title, description, onLoad, loading, hasData, children }: {
  title: string; description: string; onLoad: () => void; loading: boolean; hasData: boolean; children?: React.ReactNode;
}) {
  return (
    <div className="report-card">
      <div className="report-header">
        <div>
          <h3>{title}</h3>
          <p className="report-desc">{description}</p>
        </div>
        <button className="btn btn-small btn-secondary" onClick={onLoad} disabled={loading}>
          {loading ? "Loading..." : hasData ? "Refresh" : "Load"}
        </button>
      </div>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Funnel visualization
// ---------------------------------------------------------------------------

function FunnelViz({ steps }: { steps: any[] }) {
  if (!steps.length) return <p className="empty">No funnel data.</p>;
  const max = Math.max(...steps.map((s) => s.visitors || 0), 1);
  return (
    <div className="funnel-viz">
      {steps.map((step, i) => {
        const pct = max > 0 ? ((step.visitors || 0) / max) * 100 : 0;
        const dropoff = step.dropoff != null ? `${(step.dropoff * 100).toFixed(0)}%` : null;
        return (
          <div key={i} className="funnel-step">
            <div className="funnel-step-label">
              <span className="funnel-step-name">{step.value}</span>
              <span className="funnel-step-count">{(step.visitors || 0).toLocaleString()}</span>
            </div>
            <div className="funnel-bar-track">
              <div className="funnel-bar" style={{ width: `${Math.max(pct, 2)}%` }} />
            </div>
            {dropoff && i > 0 && (
              <div className="funnel-dropoff">-{dropoff} dropoff</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Goals visualization
// ---------------------------------------------------------------------------

function GoalsViz({ goals }: { goals: any[] }) {
  if (!goals.length) return <p className="empty">No goals data.</p>;
  return (
    <div className="goals-viz">
      {goals.map((g, i) => {
        const current = g.current ?? 0;
        const target = g.goal || 1;
        const pct = Math.min((current / target) * 100, 100);
        return (
          <div key={i} className="goal-item">
            <div className="goal-label">
              <span>{g.value || g.type}</span>
              <span className="goal-numbers">{current} / {target}</span>
            </div>
            <div className="goal-bar-track">
              <div className="goal-bar" style={{ width: `${Math.max(pct, 1)}%`, background: pct >= 100 ? "#16a34a" : "var(--primary)" }} />
            </div>
            <div className="goal-pct">{pct.toFixed(0)}%</div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Revenue visualization
// ---------------------------------------------------------------------------

function RevenueViz({ data }: { data: any }) {
  const total = data?.total ?? data;
  const sum = total?.sum ?? total?.revenue ?? 0;
  const count = total?.count ?? total?.transactions ?? 0;
  const unique = total?.unique_count ?? 0;
  const avg = total?.average ?? (count > 0 ? sum / count : 0);
  const chart = data?.chart ?? [];
  const countries = data?.country ?? [];

  return (
    <div className="revenue-viz">
      <div className="revenue-cards">
        <div className="revenue-metric">
          <div className="revenue-metric-label">Total Revenue</div>
          <div className="revenue-metric-value">${(sum || 0).toLocaleString()}</div>
        </div>
        <div className="revenue-metric">
          <div className="revenue-metric-label">Transactions</div>
          <div className="revenue-metric-value">{count.toLocaleString()}</div>
        </div>
        <div className="revenue-metric">
          <div className="revenue-metric-label">Unique Buyers</div>
          <div className="revenue-metric-value">{unique.toLocaleString()}</div>
        </div>
        <div className="revenue-metric">
          <div className="revenue-metric-label">Avg Order</div>
          <div className="revenue-metric-value">${avg.toFixed(2)}</div>
        </div>
      </div>
      {chart.length > 0 && (
        <div className="revenue-chart">
          {chart.map((c: any, i: number) => {
            const maxVal = Math.max(...chart.map((x: any) => x.y || x.sum || 0), 1);
            const val = c.y || c.sum || 0;
            const h = (val / maxVal) * 60;
            return (
              <div key={i} className="revenue-chart-bar" title={`${c.x}: $${val}`}>
                <div className="revenue-chart-fill" style={{ height: `${h}px` }} />
              </div>
            );
          })}
        </div>
      )}
      {countries.length > 0 && (
        <div className="revenue-countries">
          <h4>By Country</h4>
          {countries.slice(0, 5).map((c: any, i: number) => (
            <div key={i} className="revenue-country-row">
              <span>{c.x || c.country || "Unknown"}</span>
              <span>${(c.y || c.sum || 0).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
      {!sum && !count && chart.length === 0 && (
        <p className="empty">No revenue data yet. Complete some purchases in the store.</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Journey visualization
// ---------------------------------------------------------------------------

function UTMViz({ data }: { data: any }) {
  // Umami returns { utm_source: [{utm, views}], utm_medium: [...], ... }
  const groups = Object.entries(data ?? {}).filter(
    ([, val]) => Array.isArray(val) && (val as any[]).length > 0
  ) as [string, any[]][];

  if (!groups.length) return <p className="empty">No UTM data yet. Share links with UTM parameters to see campaign performance.</p>;

  return (
    <div className="utm-viz">
      {groups.map(([group, items]) => (
        <div key={group} className="utm-group">
          <h4 className="utm-group-title">{group.replace("_", " ")}</h4>
          {items.slice(0, 5).map((item, i) => (
            <div key={i} className="utm-row">
              <span>{item.utm || item.x || item.value || item.name || "—"}</span>
              <span className="utm-count">{(item.views || item.y || item.count || 0).toLocaleString()}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function JourneyViz({ paths }: { paths: any[] }) {
  if (!paths.length) return <p className="empty">No journey data yet. Browse the store to generate paths.</p>;
  return (
    <div className="journey-viz">
      {paths.slice(0, 10).map((p, i) => {
        const raw = p.items || p.steps || p.path || [];
        const steps = (Array.isArray(raw) ? raw : [raw]).filter(Boolean);
        const count = p.count || p.visitors || 0;
        if (!steps.length) return null;
        return (
          <div key={i} className="journey-path">
            <div className="journey-path-steps">
              {steps.map((s: any, j: number) => (
                <span key={j}>
                  {j > 0 && <span className="journey-arrow">{"\u2192"}</span>}
                  <span className="journey-node">{typeof s === "string" ? s : s?.value || s?.x || String(s)}</span>
                </span>
              ))}
            </div>
            <span className="journey-count">{count.toLocaleString()}</span>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sessions visualization
// ---------------------------------------------------------------------------

function SessionsViz({ data }: { data: any }) {
  const list = Array.isArray(data) ? data : data?.data ?? data?.sessions ?? [];
  if (!list.length) return <p className="empty">No sessions in the last 24h.</p>;
  return (
    <div className="sessions-viz">
      {list.slice(0, 10).map((s: any, i: number) => (
        <div key={i} className="session-row">
          <div className="session-info">
            <span className="session-country">{s.country || s.subdivision1 || "?"}</span>
            <span className="session-browser">{s.browser || ""} {s.os || ""}</span>
            <span className="session-device">{s.device || ""}</span>
          </div>
          <div className="session-meta">
            <span>{s.views || s.pageviews || 0} pages</span>
            <span className="session-time">
              {s.createdAt ? new Date(s.createdAt).toLocaleTimeString() : ""}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
