import { action } from "./_generated/server";
import { v } from "convex/values";
import { umamiFetch } from "./helpers";

// ----- Sessions --------------------------------------------------------------

export const getSessions = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
    query: v.optional(v.string()),
    page: v.optional(v.number()),
    pageSize: v.optional(v.number()),
    orderBy: v.optional(v.string()),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const params = new URLSearchParams({
      startAt: String(args.startAt),
      endAt: String(args.endAt),
    });
    if (args.query) params.set("query", args.query);
    if (args.page !== undefined) params.set("page", String(args.page));
    if (args.pageSize !== undefined)
      params.set("pageSize", String(args.pageSize));
    if (args.orderBy) params.set("orderBy", args.orderBy);
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/sessions?${params}`
    );
  },
});

export const getSessionStats = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const qs = `startAt=${args.startAt}&endAt=${args.endAt}`;
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/sessions/stats?${qs}`
    );
  },
});

export const getSession = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    sessionId: v.string(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/sessions/${args.sessionId}`
    );
  },
});

export const getSessionActivity = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    sessionId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const qs = `startAt=${args.startAt}&endAt=${args.endAt}`;
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/sessions/${args.sessionId}/activity?${qs}`
    );
  },
});

export const getSessionProperties = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    sessionId: v.string(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/sessions/${args.sessionId}/properties`
    );
  },
});

// ----- Event Data ------------------------------------------------------------

export const getEventDataEvents = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
    event: v.optional(v.string()),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const params = new URLSearchParams({
      startAt: String(args.startAt),
      endAt: String(args.endAt),
    });
    if (args.event) params.set("event", args.event);
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/event-data/events?${params}`
    );
  },
});

export const getEventDataStats = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const qs = `startAt=${args.startAt}&endAt=${args.endAt}`;
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/event-data/stats?${qs}`
    );
  },
});

export const getEventDataValues = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
    eventName: v.string(),
    propertyName: v.string(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const params = new URLSearchParams({
      startAt: String(args.startAt),
      endAt: String(args.endAt),
      eventName: args.eventName,
      propertyName: args.propertyName,
    });
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/event-data/values?${params}`
    );
  },
});

export const getEventDataFields = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const qs = `startAt=${args.startAt}&endAt=${args.endAt}`;
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/event-data/fields?${qs}`
    );
  },
});

// ----- Time Series -----------------------------------------------------------

export const getPageviewSeries = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
    unit: v.string(),
    timezone: v.optional(v.string()),
    url: v.optional(v.string()),
    referrer: v.optional(v.string()),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const params = new URLSearchParams({
      startAt: String(args.startAt),
      endAt: String(args.endAt),
      unit: args.unit,
    });
    if (args.timezone) params.set("timezone", args.timezone);
    if (args.url) params.set("url", args.url);
    if (args.referrer) params.set("referrer", args.referrer);
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/pageviews?${params}`
    );
  },
});

export const getEventSeries = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
    endAt: v.number(),
    unit: v.string(),
    timezone: v.optional(v.string()),
    event: v.optional(v.string()),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    const params = new URLSearchParams({
      startAt: String(args.startAt),
      endAt: String(args.endAt),
      unit: args.unit,
    });
    if (args.timezone) params.set("timezone", args.timezone);
    if (args.event) params.set("event", args.event);
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/events/series?${params}`
    );
  },
});

// ----- Realtime --------------------------------------------------------------

export const getActiveVisitors = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/websites/${args.websiteId}/active`
    );
  },
});

export const getRealtime = action({
  args: {
    apiUrl: v.string(),
    apiKey: v.string(),
    websiteId: v.string(),
    startAt: v.number(),
  },
  returns: v.any(),
  handler: async (_ctx, args) => {
    return await umamiFetch(
      args.apiUrl,
      args.apiKey,
      `/api/realtime/${args.websiteId}?startAt=${args.startAt}`
    );
  },
});
