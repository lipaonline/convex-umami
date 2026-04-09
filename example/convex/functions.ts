import { action, query } from "./_generated/server";
import { v } from "convex/values";
import { umami } from "./umami";

/**
 * Track a custom event server-side (bypasses ad-blockers).
 */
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

/**
 * Pull the latest stats from Umami into the Convex cache. Call from a cron.
 */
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

/**
 * Reactive dashboard query — reads from the local cache, so the UI
 * updates live whenever syncStats runs.
 */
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
