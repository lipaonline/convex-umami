import { defineApp } from "convex/server";
import umami from "convex-umami/convex.config.js";
import zernio from "convex-zernio/convex.config.js";

const app = defineApp();
app.use(umami);
app.use(zernio);

export default app;
