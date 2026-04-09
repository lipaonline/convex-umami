import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Cached aggregate stats per website/metric/period.
  // metric examples: "pageviews", "visitors", "visits", "bounces", "totaltime"
  // period examples: "24h", "7d", "30d", "custom"
  umamiStats: defineTable({
    websiteId: v.string(),
    metric: v.string(),
    period: v.string(),
    value: v.number(),
    previousValue: v.optional(v.number()),
    fetchedAt: v.number(),
  })
    .index("by_website_metric_period", ["websiteId", "metric", "period"])
    .index("by_website_period", ["websiteId", "period"]),

  // Cached top pages for a website/period.
  umamiPages: defineTable({
    websiteId: v.string(),
    period: v.string(),
    url: v.string(),
    views: v.number(),
    fetchedAt: v.number(),
  })
    .index("by_website_period_views", ["websiteId", "period", "views"])
    .index("by_website_period", ["websiteId", "period"]),

  // Cached top referrers for a website/period.
  umamiReferrers: defineTable({
    websiteId: v.string(),
    period: v.string(),
    referrer: v.string(),
    views: v.number(),
    fetchedAt: v.number(),
  })
    .index("by_website_period_views", ["websiteId", "period", "views"])
    .index("by_website_period", ["websiteId", "period"]),

  // Cached top custom events for a website/period.
  umamiEvents: defineTable({
    websiteId: v.string(),
    period: v.string(),
    eventName: v.string(),
    count: v.number(),
    fetchedAt: v.number(),
  })
    .index("by_website_period_count", ["websiteId", "period", "count"])
    .index("by_website_period", ["websiteId", "period"]),
});
