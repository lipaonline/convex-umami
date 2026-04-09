import { Umami } from "convex-umami";
import { components } from "./_generated/api";

export const umami = new Umami(components.umami, {
  apiUrl: process.env.UMAMI_API_URL!,
  apiKey: process.env.UMAMI_API_KEY!,
  websiteId: process.env.UMAMI_WEBSITE_ID!,
});
