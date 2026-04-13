/* eslint-disable */
/**
 * Generated `ComponentApi` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type { FunctionReference } from "convex/server";

/**
 * A utility for referencing a Convex component's exposed API.
 *
 * Useful when expecting a parameter like `components.myComponent`.
 * Usage:
 * ```ts
 * async function myFunction(ctx: QueryCtx, component: ComponentApi) {
 *   return ctx.runQuery(component.someFile.someQuery, { ...args });
 * }
 * ```
 */
export type ComponentApi<Name extends string | undefined = string | undefined> =
  {
    reports: {
      runAttribution: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          dateRange: { endDate: string; startDate: string };
          websiteId: string;
        },
        any,
        Name
      >;
      runFunnel: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          dateRange: { endDate: string; startDate: string };
          urls: Array<string>;
          websiteId: string;
          window: number;
        },
        any,
        Name
      >;
      runGoal: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          dateRange: { endDate: string; startDate: string };
          type: string;
          value: string;
          websiteId: string;
        },
        any,
        Name
      >;
      runInsights: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          dateRange: { endDate: string; startDate: string };
          fields: Array<{ name: string; type: string; value?: string }>;
          filters: Array<{ name: string; type: string; value?: string }>;
          groups?: Array<{ name: string; type: string }>;
          websiteId: string;
        },
        any,
        Name
      >;
      runJourney: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          dateRange: { endDate: string; startDate: string };
          steps?: number;
          websiteId: string;
        },
        any,
        Name
      >;
      runRetention: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          dateRange: { endDate: string; startDate: string; timezone?: string };
          websiteId: string;
        },
        any,
        Name
      >;
      runRevenue: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          currency?: string;
          dateRange: { endDate: string; startDate: string };
          websiteId: string;
        },
        any,
        Name
      >;
      runUTM: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          dateRange: { endDate: string; startDate: string };
          websiteId: string;
        },
        any,
        Name
      >;
    };
    sessions: {
      getActiveVisitors: FunctionReference<
        "action",
        "internal",
        { apiKey: string; apiUrl: string; websiteId: string },
        any,
        Name
      >;
      getEventDataEvents: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          event?: string;
          startAt: number;
          websiteId: string;
        },
        any,
        Name
      >;
      getEventDataFields: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          startAt: number;
          websiteId: string;
        },
        any,
        Name
      >;
      getEventDataStats: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          startAt: number;
          websiteId: string;
        },
        any,
        Name
      >;
      getEventDataValues: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          eventName: string;
          propertyName: string;
          startAt: number;
          websiteId: string;
        },
        any,
        Name
      >;
      getEventSeries: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          event?: string;
          startAt: number;
          timezone?: string;
          unit: string;
          websiteId: string;
        },
        any,
        Name
      >;
      getPageviewSeries: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          referrer?: string;
          startAt: number;
          timezone?: string;
          unit: string;
          url?: string;
          websiteId: string;
        },
        any,
        Name
      >;
      getRealtime: FunctionReference<
        "action",
        "internal",
        { apiKey: string; apiUrl: string; startAt: number; websiteId: string },
        any,
        Name
      >;
      getSession: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          sessionId: string;
          websiteId: string;
        },
        any,
        Name
      >;
      getSessionActivity: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          sessionId: string;
          startAt: number;
          websiteId: string;
        },
        any,
        Name
      >;
      getSessionProperties: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          sessionId: string;
          websiteId: string;
        },
        any,
        Name
      >;
      getSessions: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          orderBy?: string;
          page?: number;
          pageSize?: number;
          query?: string;
          startAt: number;
          websiteId: string;
        },
        any,
        Name
      >;
      getSessionStats: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          endAt: number;
          startAt: number;
          websiteId: string;
        },
        any,
        Name
      >;
    };
    stats: {
      getStat: FunctionReference<
        "query",
        "internal",
        { metric: string; period: string; websiteId: string },
        {
          _creationTime: number;
          _id: string;
          fetchedAt: number;
          metric: string;
          period: string;
          previousValue?: number;
          value: number;
          websiteId: string;
        } | null,
        Name
      >;
      getTopEvents: FunctionReference<
        "query",
        "internal",
        { limit?: number; period: string; websiteId: string },
        Array<{
          _creationTime: number;
          _id: string;
          count: number;
          eventName: string;
          fetchedAt: number;
          period: string;
          websiteId: string;
        }>,
        Name
      >;
      getTopPages: FunctionReference<
        "query",
        "internal",
        { limit?: number; period: string; websiteId: string },
        Array<{
          _creationTime: number;
          _id: string;
          fetchedAt: number;
          period: string;
          url: string;
          views: number;
          websiteId: string;
        }>,
        Name
      >;
      getTopReferrers: FunctionReference<
        "query",
        "internal",
        { limit?: number; period: string; websiteId: string },
        Array<{
          _creationTime: number;
          _id: string;
          fetchedAt: number;
          period: string;
          referrer: string;
          views: number;
          websiteId: string;
        }>,
        Name
      >;
      listStats: FunctionReference<
        "query",
        "internal",
        { period: string; websiteId: string },
        Array<{
          _creationTime: number;
          _id: string;
          fetchedAt: number;
          metric: string;
          period: string;
          previousValue?: number;
          value: number;
          websiteId: string;
        }>,
        Name
      >;
      sync: FunctionReference<
        "action",
        "internal",
        {
          apiKey: string;
          apiUrl: string;
          limit?: number;
          period: string;
          websiteId: string;
        },
        {
          eventsUpserted: number;
          metricsUpserted: number;
          pagesUpserted: number;
          referrersUpserted: number;
        },
        Name
      >;
    };
    tracking: {
      track: FunctionReference<
        "action",
        "internal",
        {
          apiUrl: string;
          data?: any;
          eventName?: string;
          hostname?: string;
          ip?: string;
          language?: string;
          referrer?: string;
          screen?: string;
          title?: string;
          url?: string;
          userAgent?: string;
          websiteId: string;
        },
        { status: number; success: boolean },
        Name
      >;
    };
  };
