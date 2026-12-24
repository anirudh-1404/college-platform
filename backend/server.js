import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { connectdb } from "./config/db.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import collegeRoutes from "./routes/collegeRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import { getDynamicSitemap } from "./controllers/publicController.js";

const app = express();
const PORT = process.env.PORT || 8000;

// VidyaScope MCP Server
app.use("/api/mcp", (req, res, next) =>
  import("./mcp-vs.mjs").then((m) => m.default(req, res, next)).catch(next)
);

// CORS configuration
const defaultOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
  "http://127.0.0.1:5176",
  "https://vidyascope.com",
  "https://www.vidyascope.com",
  "https://api.vidyascope.com",
  "https://onair.vidyascope.com",
  "https://masteradmin.vidyascope.com",
];

const envOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean)
  : [];

const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])];

app.use(
  cors({
    origin: function (origin, callback) {
      if (
        !origin ||
        allowedOrigins.indexOf(origin) !== -1 ||
        origin.endsWith("vidyascope.com") ||
        origin.endsWith(".onrender.com") ||
        origin.endsWith(".vercel.app")
      ) {
        callback(null, true);
      } else {
        callback(null, true); // Allow all for smooth local dev / postman
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Database Connection
connectdb();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/college", collegeRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/upload", uploadRoutes);

// Dynamic SEO XML Sitemap & robots.txt
app.get("/sitemap.xml", getDynamicSitemap);
app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send("User-agent: *\nAllow: /\n\nSitemap: https://vidyascope.com/sitemap.xml\n");
});

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    message: "VidyaScope Platform API is active and healthy.",
  });
});

// Root Route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to VidyaScope Unified REST API Server",
    docs: "/api/public/colleges",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`🚀 VidyaScope API Server running on port ${PORT}`);
});