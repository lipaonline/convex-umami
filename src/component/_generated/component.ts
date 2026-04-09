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
