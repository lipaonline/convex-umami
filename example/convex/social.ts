import { action, query } from "./_generated/server";
import { v } from "convex/values";
import { zernioComponent, getZernioConfig } from "./zernio";

/**
 * Check if Zernio is configured (env vars present).
 */
export const isConfigured = query({
  args: {},
  handler: async () => {
    return getZernioConfig() !== null;
  },
});

/**
 * List all social posts (reactive — updates when new posts are created via Zernio).
 * Tries both the configured profileId and the Zernio default profile.
 */
export const listSocialPosts = query({
  args: {},
  handler: async (ctx) => {
    const config = getZernioConfig();
    if (!config) return [];
    const posts = await ctx.runQuery(zernioComponent.posts.list, {
      profileId: config.profileId,
    });
    return posts;
  },
});

/**
 * Fetch social analytics for a post directly from Zernio REST API.
 */
export const fetchSocialAnalytics = action({
  args: { zernioPostId: v.string() },
  handler: async (_ctx, args) => {
    const config = getZernioConfig();
    if (!config) throw new Error("Zernio is not configured");
    const response = await fetch(
      `https://zernio.com/api/v1/analytics?postId=${args.zernioPostId}`,
      { headers: { Authorization: `Bearer ${config.apiKey}` } }
    );
    if (!response.ok) throw new Error(`Zernio API error: ${response.status}`);
    return await response.json();
  },
});

/**
 * Sync accounts from Zernio API into the component cache.
 */
export const syncAccounts = action({
  args: {},
  handler: async (ctx) => {
    const config = getZernioConfig();
    if (!config) throw new Error("Zernio is not configured");
    return await ctx.runAction(zernioComponent.accounts.sync, {
      apiKey: config.apiKey,
    });
  },
});

/**
 * Sync posts from Zernio API into the component cache.
 */
export const syncPosts = action({
  args: {},
  handler: async (ctx) => {
    const config = getZernioConfig();
    if (!config) throw new Error("Zernio is not configured");

    // Fetch posts from all profiles
    const response = await fetch(
      `https://zernio.com/api/v1/posts`,
      { headers: { Authorization: `Bearer ${config.apiKey}` } }
    );
    if (!response.ok) throw new Error(`Zernio API error: ${response.status}`);
    const data = await response.json();
    const posts = data.posts ?? data.data ?? data ?? [];

    let synced = 0;
    for (const post of posts) {
      const platforms = (post.platforms ?? []).map((p: any) =>
        typeof p === "string" ? p : p.platform
      );
      const accountIds = (post.platforms ?? []).map((p: any) =>
        typeof p === "string" ? "" : p.accountId?._id ?? p.accountId ?? ""
      );
      await ctx.runMutation(zernioComponent.posts.create, {
        profileId: config.profileId,
        accountIds,
        content: post.content ?? "",
        platforms,
        scheduledFor: new Date(post.scheduledFor ?? post.createdAt).getTime(),
        status: post.status === "published" ? "published" : "scheduled",
      });
      synced++;
    }
    return synced;
  },
});
