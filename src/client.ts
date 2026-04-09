import type {
  GenericActionCtx,
  GenericDataModel,
  GenericMutationCtx,
  GenericQueryCtx,
} from "convex/server";

type RunQuery = GenericQueryCtx<GenericDataModel>["runQuery"];
type RunMutation = GenericMutationCtx<GenericDataModel>["runMutation"];
type RunAction = GenericActionCtx<GenericDataModel>["runAction"];

type QueryCtx = { runQuery: RunQuery };
type ActionCtx = { runAction: RunAction; runMutation: RunMutation };

export interface UmamiConfig {
  /** Base URL of the Umami instance, e.g. https://analytics.example.com or https://cloud.umami.is */
  apiUrl: string;
  /** API key (bearer token) used to read stats from the Umami REST API. */
  apiKey: string;
  /** Default website ID used when not passed per-call. */
  websiteId?: string;
}

export interface TrackOptions {
  websiteId?: string;
  eventName?: string;
  url?: string;
  referrer?: string;
  hostname?: string;
  language?: string;
  screen?: string;
  title?: string;
  data?: Record<string, unknown>;
  userAgent?: string;
  ip?: string;
}

export type UmamiPeriod = "1h" | "24h" | "7d" | "30d" | "90d";

export interface SyncOptions {
  websiteId?: string;
  period: UmamiPeriod;
  limit?: number;
}

export interface StatRecord {
  _id: string;
  _creationTime: number;
  websiteId: string;
  metric: string;
  period: string;
  value: number;
  previousValue?: number;
  fetchedAt: number;
}

export interface PageRecord {
  _id: string;
  _creationTime: number;
  websiteId: string;
  period: string;
  url: string;
  views: number;
  fetchedAt: number;
}

export interface ReferrerRecord {
  _id: string;
  _creationTime: number;
  websiteId: string;
  period: string;
  referrer: string;
  views: number;
  fetchedAt: number;
}

export interface EventRecord {
  _id: string;
  _creationTime: number;
  websiteId: string;
  period: string;
  eventName: string;
  count: number;
  fetchedAt: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ComponentApi = any;

/**
 * Convex component client for Umami analytics.
 *
 * Features:
 *  - Server-side event tracking (bypasses client-side ad-blockers).
 *  - On-demand sync of aggregate stats into a Convex-native cache.
 *  - Reactive queries on the cache → live dashboards inside your app.
 */
export class Umami {
  public component: ComponentApi;
  private config: UmamiConfig;

  constructor(component: ComponentApi, config: UmamiConfig) {
    this.component = component;
    this.config = config;
  }

  private validateConfig() {
    if (!this.config.apiUrl) {
      throw new Error("Umami: apiUrl is required");
    }
    if (!this.config.apiKey) {
      throw new Error("Umami: apiKey is required");
    }
  }

  private resolveWebsiteId(override?: string): string {
    const websiteId = override ?? this.config.websiteId;
    if (!websiteId) {
      throw new Error(
        "Umami: websiteId is required (pass it in config or per-call)"
      );
    }
    return websiteId;
  }

  /**
   * Track a custom event or pageview server-side. Avoids ad-blockers that
   * block client-side umami.js scripts.
   */
  async track(
    ctx: ActionCtx,
    options: TrackOptions
  ): Promise<{ success: boolean; status: number }> {
    this.validateConfig();
    return await ctx.runAction(this.component.tracking.track, {
      apiUrl: this.config.apiUrl,
      websiteId: this.resolveWebsiteId(options.websiteId),
      eventName: options.eventName,
      url: options.url,
      referrer: options.referrer,
      hostname: options.hostname,
      language: options.language,
      screen: options.screen,
      title: options.title,
      data: options.data,
      userAgent: options.userAgent,
      ip: options.ip,
    });
  }

  /**
   * Pull aggregate stats, top pages, referrers and events from the Umami
   * REST API into the component cache tables.
   */
  async syncStats(
    ctx: ActionCtx,
    options: SyncOptions
  ): Promise<{
    metricsUpserted: number;
    pagesUpserted: number;
    referrersUpserted: number;
    eventsUpserted: number;
  }> {
    this.validateConfig();
    return await ctx.runAction(this.component.stats.sync, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      period: options.period,
      limit: options.limit,
    });
  }

  // ---- Reactive read helpers (safe to call from queries) -------------------

  async getStat(
    ctx: QueryCtx,
    options: { websiteId?: string; metric: string; period: UmamiPeriod }
  ): Promise<StatRecord | null> {
    return await ctx.runQuery(this.component.stats.getStat, {
      websiteId: this.resolveWebsiteId(options.websiteId),
      metric: options.metric,
      period: options.period,
    });
  }

  async listStats(
    ctx: QueryCtx,
    options: { websiteId?: string; period: UmamiPeriod }
  ): Promise<StatRecord[]> {
    return await ctx.runQuery(this.component.stats.listStats, {
      websiteId: this.resolveWebsiteId(options.websiteId),
      period: options.period,
    });
  }

  async getPageviews(
    ctx: QueryCtx,
    options: { websiteId?: string; period: UmamiPeriod }
  ): Promise<number> {
    const stat = await this.getStat(ctx, {
      websiteId: options.websiteId,
      metric: "pageviews",
      period: options.period,
    });
    return stat?.value ?? 0;
  }

  async getVisitors(
    ctx: QueryCtx,
    options: { websiteId?: string; period: UmamiPeriod }
  ): Promise<number> {
    const stat = await this.getStat(ctx, {
      websiteId: options.websiteId,
      metric: "visitors",
      period: options.period,
    });
    return stat?.value ?? 0;
  }

  async getTopPages(
    ctx: QueryCtx,
    options: { websiteId?: string; period: UmamiPeriod; limit?: number }
  ): Promise<PageRecord[]> {
    return await ctx.runQuery(this.component.stats.getTopPages, {
      websiteId: this.resolveWebsiteId(options.websiteId),
      period: options.period,
      limit: options.limit,
    });
  }

  async getTopReferrers(
    ctx: QueryCtx,
    options: { websiteId?: string; period: UmamiPeriod; limit?: number }
  ): Promise<ReferrerRecord[]> {
    return await ctx.runQuery(this.component.stats.getTopReferrers, {
      websiteId: this.resolveWebsiteId(options.websiteId),
      period: options.period,
      limit: options.limit,
    });
  }

  async getTopEvents(
    ctx: QueryCtx,
    options: { websiteId?: string; period: UmamiPeriod; limit?: number }
  ): Promise<EventRecord[]> {
    return await ctx.runQuery(this.component.stats.getTopEvents, {
      websiteId: this.resolveWebsiteId(options.websiteId),
      period: options.period,
      limit: options.limit,
    });
  }
}
