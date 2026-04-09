import { action } from "./_generated/server";
import { v } from "convex/values";

/**
 * Server-side event tracking. Proxies to Umami's `/api/send` endpoint
 * from a Convex action, which bypasses client-side ad-blockers.
 *
 * Works with Umami Cloud and self-hosted instances (v2+).
 */
export const track = action({
  args: {
    apiUrl: v.string(),
    websiteId: v.string(),
    eventName: v.optional(v.string()),
    url: v.optional(v.string()),
    referrer: v.optional(v.string()),
    hostname: v.optional(v.string()),
    language: v.optional(v.string()),
    screen: v.optional(v.string()),
    title: v.optional(v.string()),
    data: v.optional(v.any()),
    userAgent: v.optional(v.string()),
    ip: v.optional(v.string()),
  },
  returns: v.object({
    success: v.boolean(),
    status: v.number(),
  }),
  handler: async (_ctx, args) => {
    const endpoint = `${args.apiUrl.replace(/\/$/, "")}/api/send`;

    const payload = {
      type: "event",
      payload: {
        website: args.websiteId,
        url: args.url ?? "/",
        referrer: args.referrer ?? "",
        hostname: args.hostname ?? "",
        language: args.language ?? "en",
        screen: args.screen ?? "",
        title: args.title,
        name: args.eventName,
        data: args.data,
      },
    };

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "User-Agent":
        args.userAgent ??
        "Mozilla/5.0 (convex-umami) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    };

    if (args.ip) {
      headers["X-Forwarded-For"] = args.ip;
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Umami track failed (${response.status}): ${errorBody}`
      );
    }

    return {
      success: true,
      status: response.status,
    };
  },
});
