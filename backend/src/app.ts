
import express from "express";
import cors from "cors";

import authRoutes from "./modules/auth/auth.routes.js";
import studentRoutes from "./modules/students/student.routes.js";
import institutionRegistrationRoutes from "./modules/institution-registrations/institution-registration.routes.js";
import organizationRoutes from "./modules/organizations/organization.routes.js";
import { authenticateToken } from "./middleware/auth.middleware.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "School Management API is running",
  });
});

// API routes
app.use("/api/v1/organizations", organizationRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/students", authenticateToken, studentRoutes);
app.use("/api/v1/institution-registrations", institutionRegistrationRoutes);

export default app;
