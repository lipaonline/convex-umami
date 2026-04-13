import { action } from "./_generated/server";
import { v } from "convex/values";
import { umamiPost } from "./helpers";

// ----- Report actions --------------------------------------------------------
// All reports use POST /api/reports/:type with the Umami v2 format:
// { websiteId, type, name, filters: {}, parameters: { startDate, endDate, ... } }

function toISO(date: string): string {
  return date.includes("T") ? date : `${date}T00:00:00Z`;
}

export const runFunnel = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    dateRange: v.object({ startDate: v.string(), endDate: v.string() }),
    urls: v.array(v.string()),
    window: v.number(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiPost(args.apiUrl, args.apiKey, "/api/reports/funnel", {
      websiteId: args.websiteId,
      type: "funnel",
      name: "Funnel",
      filters: {},
      parameters: {
        startDate: toISO(args.dateRange.startDate),
        endDate: toISO(args.dateRange.endDate),
        steps: args.urls.map((url) => ({ type: "path", value: url })),
        window: args.window,
      },
    });
  },
});

export const runRetention = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    dateRange: v.object({
      startDate: v.string(),
      endDate: v.string(),
      timezone: v.optional(v.string()),
    }),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiPost(
      args.apiUrl,
      args.apiKey,
      "/api/reports/retention",
      {
        websiteId: args.websiteId,
        type: "retention",
        name: "Retention",
        filters: {},
        parameters: {
          startDate: toISO(args.dateRange.startDate),
          endDate: toISO(args.dateRange.endDate),
          timezone: args.dateRange.timezone,
        },
      }
    );
  },
});

export const runGoal = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    dateRange: v.object({ startDate: v.string(), endDate: v.string() }),
    type: v.string(),
    value: v.string(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiPost(args.apiUrl, args.apiKey, "/api/reports/goal", {
      websiteId: args.websiteId,
      type: "goal",
      name: "Goal",
      filters: {},
      parameters: {
        startDate: toISO(args.dateRange.startDate),
        endDate: toISO(args.dateRange.endDate),
        type: args.type,
        value: args.value,
      },
    });
  },
});

export const runUTM = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    dateRange: v.object({ startDate: v.string(), endDate: v.string() }),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiPost(args.apiUrl, args.apiKey, "/api/reports/utm", {
      websiteId: args.websiteId,
      type: "utm",
      name: "UTM",
      filters: {},
      parameters: {
        startDate: toISO(args.dateRange.startDate),
        endDate: toISO(args.dateRange.endDate),
      },
    });
  },
});

export const runJourney = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    dateRange: v.object({ startDate: v.string(), endDate: v.string() }),
    steps: v.optional(v.number()),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiPost(
      args.apiUrl,
      args.apiKey,
      "/api/reports/journey",
      {
        websiteId: args.websiteId,
        type: "journey",
        name: "Journey",
        filters: {},
        parameters: {
          startDate: toISO(args.dateRange.startDate),
          endDate: toISO(args.dateRange.endDate),
          steps: args.steps ?? 5,
        },
      }
    );
  },
});

export const runRevenue = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    dateRange: v.object({ startDate: v.string(), endDate: v.string() }),
    currency: v.optional(v.string()),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiPost(
      args.apiUrl,
      args.apiKey,
      "/api/reports/revenue",
      {
        websiteId: args.websiteId,
        type: "revenue",
        name: "Revenue",
        filters: {},
        parameters: {
          startDate: toISO(args.dateRange.startDate),
          endDate: toISO(args.dateRange.endDate),
          currency: args.currency,
        },
      }
    );
  },
});

export const runAttribution = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    dateRange: v.object({ startDate: v.string(), endDate: v.string() }),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiPost(
      args.apiUrl,
      args.apiKey,
      "/api/reports/attribution",
      {
        websiteId: args.websiteId,
        type: "attribution",
        name: "Attribution",
        filters: {},
        parameters: {
          startDate: toISO(args.dateRange.startDate),
          endDate: toISO(args.dateRange.endDate),
        },
      }
    );
  },
});

export const runInsights = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    dateRange: v.object({ startDate: v.string(), endDate: v.string() }),
    fields: v.array(
      v.object({ name: v.string(), type: v.string(), value: v.optional(v.string()) })
    ),
    filters: v.array(
      v.object({ name: v.string(), type: v.string(), value: v.optional(v.string()) })
    ),
    groups: v.optional(
      v.array(
        v.object({ name: v.string(), type: v.string() })
      )
    ),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiPost(
      args.apiUrl,
      args.apiKey,
      "/api/reports/insights",
      {
        websiteId: args.websiteId,
        type: "breakdown",
        name: "Insights",
        filters: {},
        parameters: {
          startDate: toISO(args.dateRange.startDate),
          endDate: toISO(args.dateRange.endDate),
          fields: args.fields,
          groups: args.groups,
        },
      }
    );
  },
});
