import { action, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

// ----- Helpers ---------------------------------------------------------------

function periodToRange(period: string): { startAt: number; endAt: number } {
  const endAt = Date.now();
  let startAt: number;
  switch (period) {
    case "1h":
      startAt = endAt - 60 * 60 * 1000;
      break;
    case "24h":
      startAt = endAt - 24 * 60 * 60 * 1000;
      break;
    case "7d":
      startAt = endAt - 7 * 24 * 60 * 60 * 1000;
      break;
    case "30d":
      startAt = endAt - 30 * 24 * 60 * 60 * 1000;
      break;
    case "90d":
      startAt = endAt - 90 * 24 * 60 * 60 * 1000;
      break;
    default:
      startAt = endAt - 24 * 60 * 60 * 1000;
  }
  return { startAt, endAt };
}

async function umamiFetch(
  apiUrl: string,
  apiKey: string,
  path: string
): Promise<unknown> {
  const url = `${apiUrl.replace(/\/$/, "")}${path}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
  });
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Umami API ${path} failed (${response.status}): ${errorBody}`);
  }
  return await response.json();
}

// ----- Sync action -----------------------------------------------------------

/**
 * Pulls stats, top pages, top referrers and top events from the Umami API
 * into the component cache tables. Intended to be called from a cron or
 * manually from a mutation/action in the consumer app.
 */
export const sync = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    period: v.string(),
    limit: v.optional(v.number()),
  },
  returns: v.object({
    metricsUpserted: v.number(),
    pagesUpserted: v.number(),
    referrersUpserted: v.number(),
    eventsUpserted: v.number(),
  }),
  handler: async (ctx, args) => {
    const { startAt, endAt } = periodToRange(args.period);
    const limit = args.limit ?? 20;
    const qs = `startAt=${startAt}&endAt=${endAt}`;

    // 1. Aggregate stats (pageviews, visitors, visits, bounces, totaltime)
    const stats = (await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/stats?${qs}`
    )) as Record<string, { value: number; prev?: number }>;

    const metricsUpserted = await ctx.runMutation(
      internal.stats.upsertMetrics,
      {
        websiteId: args.websiteId,
        period: args.period,
        stats: Object.entries(stats).map(([metric, v]) => ({
          metric,
          value: v?.value ?? 0,
          previousValue: v?.prev,
        })),
      }
    );

    // 2. Top pages
    const pages = (await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/metrics?type=url&${qs}&limit=${limit}`
    )) as Array<{ x: string; y: number }>;

    const pagesUpserted = await ctx.runMutation(internal.stats.upsertPages, {
      websiteId: args.websiteId,
      period: args.period,
      pages: pages.map((p) => ({ url: p.x, views: p.y })),
    });

    // 3. Top referrers
    const referrers = (await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/metrics?type=referrer&${qs}&limit=${limit}`
    )) as Array<{ x: string; y: number }>;

    const referrersUpserted = await ctx.runMutation(
      internal.stats.upsertReferrers,
      {
        websiteId: args.websiteId,
        period: args.period,
        referrers: referrers.map((r) => ({ referrer: r.x, views: r.y })),
      }
    );

    // 4. Top events
    const events = (await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/metrics?type=event&${qs}&limit=${limit}`
    )) as Array<{ x: string; y: number }>;

    const eventsUpserted = await ctx.runMutation(internal.stats.upsertEvents, {
      websiteId: args.websiteId,
      period: args.period,
      events: events.map((e) => ({ eventName: e.x, count: e.y })),
    });

    return {
      metricsUpserted,
      pagesUpserted,
      referrersUpserted,
      eventsUpserted,
    };
  },
});

// ----- Internal upserts ------------------------------------------------------

export const upsertMetrics = internalMutation({
  args: {
    websiteId: v.string(),
    period: v.string(),
    stats: v.array(
      v.object({
        metric: v.string(),
        value: v.number(),
        previousValue: v.optional(v.number()),
      })
    ),
  },
  returns: v.number(),
  handler: async (ctx, args) => {
    const fetchedAt = Date.now();
    for (const s of args.stats) {
      const existing = await ctx.db
        .query("umamiStats")
        .withIndex("by_website_metric_period", (q) =>
          q
            .eq("websiteId", args.websiteId)
            .eq("metric", s.metric)
            .eq("period", args.period)
        )
        .first();
      if (existing) {
        await ctx.db.patch(existing._id, {
          value: s.value,
          previousValue: s.previousValue,
          fetchedAt,
        });
      } else {
        await ctx.db.insert("umamiStats", {
          websiteId: args.websiteId,
          metric: s.metric,
          period: args.period,
          value: s.value,
          previousValue: s.previousValue,
          fetchedAt,
        });
      }
    }
    return args.stats.length;
  },
});

export const upsertPages = internalMutation({
  args: {
    websiteId: v.string(),
    period: v.string(),
    pages: v.array(v.object({ url: v.string(), views: v.number() })),
  },
  returns: v.number(),
  handler: async (ctx, args) => {
    const fetchedAt = Date.now();
    // Replace-all strategy: clear existing for this websiteId/period, then insert fresh.
    const existing = await ctx.db
      .query("umamiPages")
      .withIndex("by_website_period", (q) =>
        q.eq("websiteId", args.websiteId).eq("period", args.period)
      )
      .collect();
    for (const row of existing) {
      await ctx.db.delete(row._id);
    }
    for (const p of args.pages) {
      await ctx.db.insert("umamiPages", {
        websiteId: args.websiteId,
        period: args.period,
        url: p.url,
        views: p.views,
        fetchedAt,
      });
    }
    return args.pages.length;
  },
});

export const upsertReferrers = internalMutation({
  args: {
    websiteId: v.string(),
    period: v.string(),
    referrers: v.array(
      v.object({ referrer: v.string(), views: v.number() })
    ),
  },
  returns: v.number(),
  handler: async (ctx, args) => {
    const fetchedAt = Date.now();
    const existing = await ctx.db
      .query("umamiReferrers")
      .withIndex("by_website_period", (q) =>
        q.eq("websiteId", args.websiteId).eq("period", args.period)
      )
      .collect();
    for (const row of existing) {
      await ctx.db.delete(row._id);
    }
    for (const r of args.referrers) {
      await ctx.db.insert("umamiReferrers", {
        websiteId: args.websiteId,
        period: args.period,
        referrer: r.referrer,
        views: r.views,
        fetchedAt,
      });
    }
    return args.referrers.length;
  },
});

export const upsertEvents = internalMutation({
  args: {
    websiteId: v.string(),
    period: v.string(),
    events: v.array(
      v.object({ eventName: v.string(), count: v.number() })
    ),
  },
  returns: v.number(),
  handler: async (ctx, args) => {
    const fetchedAt = Date.now();
    const existing = await ctx.db
      .query("umamiEvents")
      .withIndex("by_website_period", (q) =>
        q.eq("websiteId", args.websiteId).eq("period", args.period)
      )
      .collect();
    for (const row of existing) {
      await ctx.db.delete(row._id);
    }
    for (const e of args.events) {
      await ctx.db.insert("umamiEvents", {
        websiteId: args.websiteId,
        period: args.period,
        eventName: e.eventName,
        count: e.count,
        fetchedAt,
      });
    }
    return args.events.length;
  },
});

// ----- Reactive queries (the kill feature) ----------------------------------

const statRecord = v.object({
  _id: v.id("umamiStats"),
  _creationTime: v.number(),
  websiteId: v.string(),
  metric: v.string(),
  period: v.string(),
  value: v.number(),
  previousValue: v.optional(v.number()),
  fetchedAt: v.number(),
});

export const getStat = query({
  args: {
    websiteId: v.string(),
    metric: v.string(),
    period: v.string(),
  },
  returns: v.union(statRecord, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("umamiStats")
      .withIndex("by_website_metric_period", (q) =>
        q
          .eq("websiteId", args.websiteId)
          .eq("metric", args.metric)
          .eq("period", args.period)
      )
      .first();
  },
});

export const listStats = query({
  args: {
    websiteId: v.string(),
    period: v.string(),
  },
  returns: v.array(statRecord),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("umamiStats")
      .withIndex("by_website_period", (q) =>
        q.eq("websiteId", args.websiteId).eq("period", args.period)
      )
      .collect();
  },
});

export const getTopPages = query({
  args: {
    websiteId: v.string(),
    period: v.string(),
    limit: v.optional(v.number()),
  },
  returns: v.array(
    v.object({
      _id: v.id("umamiPages"),
      _creationTime: v.number(),
      websiteId: v.string(),
      period: v.string(),
      url: v.string(),
      views: v.number(),
      fetchedAt: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    return await ctx.db
      .query("umamiPages")
      .withIndex("by_website_period_views", (q) =>
        q.eq("websiteId", args.websiteId).eq("period", args.period)
      )
      .order("desc")
      .take(limit);
  },
});

export const getTopReferrers = query({
  args: {
    websiteId: v.string(),
    period: v.string(),
    limit: v.optional(v.number()),
  },
  returns: v.array(
    v.object({
      _id: v.id("umamiReferrers"),
      _creationTime: v.number(),
      websiteId: v.string(),
      period: v.string(),
      referrer: v.string(),
      views: v.number(),
      fetchedAt: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    return await ctx.db
      .query("umamiReferrers")
      .withIndex("by_website_period_views", (q) =>
        q.eq("websiteId", args.websiteId).eq("period", args.period)
      )
      .order("desc")
      .take(limit);
  },
});

export const getTopEvents = query({
  args: {
    websiteId: v.string(),
    period: v.string(),
    limit: v.optional(v.number()),
  },
  returns: v.array(
    v.object({
      _id: v.id("umamiEvents"),
      _creationTime: v.number(),
      websiteId: v.string(),
      period: v.string(),
      eventName: v.string(),
      count: v.number(),
      fetchedAt: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    return await ctx.db
      .query("umamiEvents")
      .withIndex("by_website_period_count", (q) =>
        q.eq("websiteId", args.websiteId).eq("period", args.period)
      )
      .order("desc")
      .take(limit);
  },
});
