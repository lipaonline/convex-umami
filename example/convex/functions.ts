import { action, query } from "./_generated/server";
import { v } from "convex/values";
import { umami } from "./umami";

// ---------------------------------------------------------------------------
// Tracking
// ---------------------------------------------------------------------------

export const trackPageview = action({
  args: {
    url: v.string(),
    title: v.optional(v.string()),
    referrer: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await umami.track(ctx, {
      url: args.url,
      title: args.title,
      referrer: args.referrer,
    });
  },
});

export const trackEvent = action({
  args: {
    eventName: v.string(),
    url: v.optional(v.string()),
    data: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    return await umami.track(ctx, {
      eventName: args.eventName,
      url: args.url ?? "/",
      data: args.data,
    });
  },
});

// ---------------------------------------------------------------------------
// Sync & cached reactive queries
// ---------------------------------------------------------------------------

export const syncStats = action({
  args: {
    period: v.union(
      v.literal("1h"),
      v.literal("24h"),
      v.literal("7d"),
      v.literal("30d"),
      v.literal("90d")
    ),
  },
  handler: async (ctx, args) => {
    return await umami.syncStats(ctx, { period: args.period });
  },
});

export const dashboard = query({
  args: {
    period: v.union(
      v.literal("1h"),
      v.literal("24h"),
      v.literal("7d"),
      v.literal("30d"),
      v.literal("90d")
    ),
  },
  handler: async (ctx, { period }) => {
    const [pageviews, visitors, topPages, topReferrers, topEvents] =
      await Promise.all([
        umami.getPageviews(ctx, { period }),
        umami.getVisitors(ctx, { period }),
        umami.getTopPages(ctx, { period, limit: 10 }),
        umami.getTopReferrers(ctx, { period, limit: 10 }),
        umami.getTopEvents(ctx, { period, limit: 10 }),
      ]);
    return { pageviews, visitors, topPages, topReferrers, topEvents };
  },
});

// ---------------------------------------------------------------------------
// Reports (pass-through actions)
// ---------------------------------------------------------------------------

export const getActiveVisitors = action({
  args: {},
  handler: async (ctx) => {
    return await umami.getActiveVisitors(ctx);
  },
});

export const getFunnel = action({
  args: {
    startDate: v.string(),
    endDate: v.string(),
    urls: v.array(v.string()),
    window: v.number(),
  },
  handler: async (ctx, args) => {
    return await umami.runFunnel(ctx, {
      dateRange: { startDate: args.startDate, endDate: args.endDate },
      urls: args.urls,
      window: args.window,
    });
  },
});

export const getGoals = action({
  args: {
    startDate: v.string(),
    endDate: v.string(),
    goals: v.array(
      v.object({ type: v.string(), value: v.string(), goal: v.number() })
    ),
  },
  handler: async (ctx, args) => {
    const results = await umami.runGoals(ctx, {
      dateRange: { startDate: args.startDate, endDate: args.endDate },
      goals: args.goals,
    }) as any[];
    // Flatten result objects for the frontend
    return results.map((g: any) => {
      const r = g.result;
      console.log("goal result raw:", JSON.stringify(r));
      const current = typeof r === "number" ? r : (r?.num ?? r?.total ?? 0);
      return { type: g.type, value: g.value, goal: g.goal, current };
    });
  },
});

export const getRevenue = action({
  args: {
    startDate: v.string(),
    endDate: v.string(),
    currency: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await umami.runRevenue(ctx, {
      dateRange: { startDate: args.startDate, endDate: args.endDate },
      currency: args.currency ?? "USD",
    });
  },
});

export const getJourney = action({
  args: {
    startDate: v.string(),
    endDate: v.string(),
    steps: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await umami.runJourney(ctx, {
      dateRange: { startDate: args.startDate, endDate: args.endDate },
      steps: args.steps ?? 5,
    });
  },
});

export const getUTM = action({
  args: {
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    return await umami.runUTM(ctx, {
      dateRange: { startDate: args.startDate, endDate: args.endDate },
    });
  },
});

export const getRecentSessions = action({
  args: {
    startAt: v.number(),
    endAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await umami.getSessions(ctx, {
      startAt: args.startAt,
      endAt: args.endAt,
      pageSize: 10,
    });
  },
});
