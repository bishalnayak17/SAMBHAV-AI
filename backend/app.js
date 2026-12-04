const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const app = express();

const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  // Allow non-browser requests (curl, server-to-server) that send no Origin.
  if (!origin) return true;
  // Allow any local dev origin (localhost / 127.0.0.1 on any port, http or https).
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  // Allow explicitly configured origins.
  return configuredOrigins.includes(origin);
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) return callback(null, true);
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);
app.use(express.json());

app.use("/user", require("./routes/userRoutes"));
app.use("/auth", require("./routes/authRoutes"));
app.use("/admin/auth", require("./routes/adminAuthRoutes"));
app.use("/policy", require("./routes/policyRoutes"));
app.use("/claim", require("./routes/claimRoutes"));
app.use("/admin", require("./routes/adminRoutes"));
app.use("/dbs", require("./routes/dbsRoutes"));
app.use("/receipt", require("./routes/receiptRoutes"));
app.use("/monitoring", require("./routes/monitoringRoutes"));
app.use("/ai", require("./routes/aiRoutes"));
app.use("/news", require("./routes/newsRoutes"));
// Attempt to load optional DB config; continue if not present
try {
  require("./config/db");
} catch (err) {
  console.warn("Optional DB config not found, continuing without DB.");
}

app.get("/test", (req, res) => {
  res.json({ message: "Backend running" });
});

module.exports = app;
