import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./config/config.js";

// Import all routes
import authRoutes from "./routes/auth.routes.js";
import driverRoutes from "./routes/driverRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";
import safetyRoutes from "./routes/safetyRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";

import errorHandler from "./middlewares/error.middleware.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// Auth routes (with v1 prefix as per auth API)
app.use("/api/v1/auth", authRoutes);

// Feature routes (without v1 prefix to match teammate API calls)
app.use("/api/drivers", driverRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/safety", safetyRoutes);
app.use("/api/analytics", analyticsRoutes);

// Health checks
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "TransitOps Backend" });
});
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "TransitOps Backend API" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Global error handler
app.use(errorHandler);

export default app;
