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

// ----- New option types for pass-through actions -----------------------------

export interface DateRangeOptions {
  websiteId?: string;
  startAt: number;
  endAt: number;
}

export interface GetSessionsOptions extends DateRangeOptions {
  query?: string;
  page?: number;
  pageSize?: number;
  orderBy?: string;
}

export interface GetSessionActivityOptions {
  websiteId?: string;
  sessionId: string;
  startAt: number;
  endAt: number;
}

export interface SessionIdOptions {
  websiteId?: string;
  sessionId: string;
}

export interface GetEventDataEventsOptions extends DateRangeOptions {
  event?: string;
}

export interface GetEventDataValuesOptions extends DateRangeOptions {
  eventName: string;
  propertyName: string;
}

export interface PageviewSeriesOptions extends DateRangeOptions {
  unit: string;
  timezone?: string;
  url?: string;
  referrer?: string;
}

export interface EventSeriesOptions extends DateRangeOptions {
  unit: string;
  timezone?: string;
  event?: string;
}

export interface RealtimeOptions {
  websiteId?: string;
  startAt: number;
}

export interface ReportDateRange {
  startDate: string;
  endDate: string;
  timezone?: string;
}

export interface FunnelOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
  urls: string[];
  window: number;
}

export interface RetentionOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
}

export interface GoalDefinition {
  type: string;
  value: string;
  goal: number;
}

export interface GoalsOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
  goals: GoalDefinition[];
}

export interface GoalOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
  type: string;
  value: string;
}

export interface UTMOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
}

export interface JourneyOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
  steps?: number;
}

export interface RevenueOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
  currency?: string;
}

export interface AttributionOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
}

export interface InsightField {
  name: string;
  type: string;
  value?: string;
}

export interface InsightsOptions {
  websiteId?: string;
  dateRange: ReportDateRange;
  fields: InsightField[];
  filters: InsightField[];
  groups?: Array<{ name: string; type: string }>;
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
 *  - Pass-through actions for sessions, event data, time series, realtime.
 *  - Report runners: funnel, retention, goals, UTM, journey, revenue, attribution, insights.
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

  // ===========================================================================
  // Tracking
  // ===========================================================================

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

  // ===========================================================================
  // Sync & cached reactive queries
  // ===========================================================================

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

  // ===========================================================================
  // Sessions (pass-through actions)
  // ===========================================================================

  async getSessions(
    ctx: ActionCtx,
    options: GetSessionsOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getSessions, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
      endAt: options.endAt,
      query: options.query,
      page: options.page,
      pageSize: options.pageSize,
      orderBy: options.orderBy,
    });
  }

  async getSessionStats(
    ctx: ActionCtx,
    options: DateRangeOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getSessionStats, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
      endAt: options.endAt,
    });
  }

  async getSession(
    ctx: ActionCtx,
    options: SessionIdOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getSession, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      sessionId: options.sessionId,
    });
  }

  async getSessionActivity(
    ctx: ActionCtx,
    options: GetSessionActivityOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getSessionActivity, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      sessionId: options.sessionId,
      startAt: options.startAt,
      endAt: options.endAt,
    });
  }

  async getSessionProperties(
    ctx: ActionCtx,
    options: SessionIdOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getSessionProperties, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      sessionId: options.sessionId,
    });
  }

  // ===========================================================================
  // Event Data (pass-through actions)
  // ===========================================================================

  async getEventDataEvents(
    ctx: ActionCtx,
    options: GetEventDataEventsOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getEventDataEvents, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
      endAt: options.endAt,
      event: options.event,
    });
  }

  async getEventDataStats(
    ctx: ActionCtx,
    options: DateRangeOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getEventDataStats, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
      endAt: options.endAt,
    });
  }

  async getEventDataValues(
    ctx: ActionCtx,
    options: GetEventDataValuesOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getEventDataValues, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
      endAt: options.endAt,
      eventName: options.eventName,
      propertyName: options.propertyName,
    });
  }

  async getEventDataFields(
    ctx: ActionCtx,
    options: DateRangeOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getEventDataFields, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
      endAt: options.endAt,
    });
  }

  // ===========================================================================
  // Time Series (pass-through actions)
  // ===========================================================================

  async getPageviewSeries(
    ctx: ActionCtx,
    options: PageviewSeriesOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getPageviewSeries, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
      endAt: options.endAt,
      unit: options.unit,
      timezone: options.timezone,
      url: options.url,
      referrer: options.referrer,
    });
  }

  async getEventSeries(
    ctx: ActionCtx,
    options: EventSeriesOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getEventSeries, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
      endAt: options.endAt,
      unit: options.unit,
      timezone: options.timezone,
      event: options.event,
    });
  }

  // ===========================================================================
  // Realtime (pass-through actions)
  // ===========================================================================

  async getActiveVisitors(
    ctx: ActionCtx,
    options?: { websiteId?: string }
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getActiveVisitors, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options?.websiteId),
    });
  }

  async getRealtime(
    ctx: ActionCtx,
    options: RealtimeOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.sessions.getRealtime, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      startAt: options.startAt,
    });
  }

  // ===========================================================================
  // Reports (pass-through actions)
  // ===========================================================================

  async runFunnel(
    ctx: ActionCtx,
    options: FunnelOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.reports.runFunnel, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      dateRange: options.dateRange,
      urls: options.urls,
      window: options.window,
    });
  }

  async runRetention(
    ctx: ActionCtx,
    options: RetentionOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.reports.runRetention, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      dateRange: options.dateRange,
    });
  }

  async runGoals(
    ctx: ActionCtx,
    options: GoalsOptions
  ): Promise<unknown> {
    this.validateConfig();
    const results = [];
    for (const goal of options.goals) {
      const result = await ctx.runAction(this.component.reports.runGoal, {
        apiUrl: this.config.apiUrl,
        apiKey: this.config.apiKey,
        websiteId: this.resolveWebsiteId(options.websiteId),
        dateRange: options.dateRange,
        type: goal.type,
        value: goal.value,
      });
      results.push({ ...goal, result });
    }
    return results;
  }

  async runGoal(
    ctx: ActionCtx,
    options: GoalOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.reports.runGoal, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      dateRange: options.dateRange,
      type: options.type,
      value: options.value,
    });
  }

  async runUTM(
    ctx: ActionCtx,
    options: UTMOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.reports.runUTM, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      dateRange: options.dateRange,
    });
  }

  async runJourney(
    ctx: ActionCtx,
    options: JourneyOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.reports.runJourney, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      dateRange: options.dateRange,
      steps: options.steps,
    });
  }

  async runRevenue(
    ctx: ActionCtx,
    options: RevenueOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.reports.runRevenue, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      dateRange: options.dateRange,
      currency: options.currency,
    });
  }

  async runAttribution(
    ctx: ActionCtx,
    options: AttributionOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.reports.runAttribution, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      dateRange: options.dateRange,
    });
  }

  async runInsights(
    ctx: ActionCtx,
    options: InsightsOptions
  ): Promise<unknown> {
    this.validateConfig();
    return await ctx.runAction(this.component.reports.runInsights, {
      apiUrl: this.config.apiUrl,
      apiKey: this.config.apiKey,
      websiteId: this.resolveWebsiteId(options.websiteId),
      dateRange: options.dateRange,
      fields: options.fields,
      filters: options.filters,
      groups: options.groups,
    });
  }
}
