import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "sync umami 24h",
  { minutes: 5 },
  api.functions.syncStats,
  { period: "24h" }
);

crons.interval(
  "sync umami 7d",
  { minutes: 15 },
  api.functions.syncStats,
  { period: "7d" }
);

export default crons;
