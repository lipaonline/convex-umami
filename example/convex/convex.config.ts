import { defineApp } from "convex/server";
import umami from "convex-umami/convex.config.js";

const app = defineApp();
app.use(umami);

export default app;
