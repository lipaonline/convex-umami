# convex-umami

Convex component for **Umami analytics** with server-side tracking and reactive cached dashboards.

## Why this component

- **Server-side tracking** — proxy tracking calls through a Convex action to bypass client-side ad-blockers.
- **Reactive cached dashboards** — stats are pulled from Umami into Convex tables. Your UI subscribes to normal Convex queries, so dashboards update live without polling.
- **Privacy-first** — works with self-hosted Umami and Umami Cloud. No cookies, GDPR-friendly.

## Install

```bash
npm install convex-umami
```

## Setup

```ts
// convex/convex.config.ts
import { defineApp } from "convex/server";
import umami from "convex-umami/convex.config.js";

const app = defineApp();
app.use(umami);
export default app;
```

```ts
// convex/analytics.ts
import { Umami } from "convex-umami";
import { components } from "./_generated/api";
import { action, query } from "./_generated/server";
import { v } from "convex/values";

const umami = new Umami(components.umami, {
  apiUrl: process.env.UMAMI_API_URL!,
  apiKey: process.env.UMAMI_API_KEY!,
  websiteId: process.env.UMAMI_WEBSITE_ID!,
});

// Server-side tracking (bypasses ad-blockers)
export const trackSignup = action({
  args: { plan: v.string() },
  handler: async (ctx, { plan }) => {
    await umami.track(ctx, {
      eventName: "signup",
      url: "/pricing",
      data: { plan },
    });
  },
});

// Sync the cache (call from cron or manually)
export const syncStats = action({
  args: {},
  handler: async (ctx) => {
    await umami.syncStats(ctx, { period: "24h" });
    await umami.syncStats(ctx, { period: "7d" });
  },
});

// Reactive dashboard query — updates live as the cache changes
export const dashboard = query({
  args: {},
  handler: async (ctx) => {
    return {
      pageviews24h: await umami.getPageviews(ctx, { period: "24h" }),
      visitors24h: await umami.getVisitors(ctx, { period: "24h" }),
      topPages: await umami.getTopPages(ctx, { period: "24h", limit: 10 }),
      topReferrers: await umami.getTopReferrers(ctx, { period: "24h", limit: 10 }),
      topEvents: await umami.getTopEvents(ctx, { period: "24h", limit: 10 }),
    };
  },
});
```

## Cron example

```ts
// convex/crons.ts
import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "sync umami stats",
  { minutes: 5 },
  api.analytics.syncStats
);

export default crons;
```

## License

MIT
