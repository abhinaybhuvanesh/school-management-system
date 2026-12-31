
import express from "express";
import cors from "cors";

import authRoutes from "./modules/auth/auth.routes.js";
import studentRoutes from "./modules/students/student.routes.js";
import institutionRegistrationRoutes from "./modules/institution-registrations/institution-registration.routes.js";
import organizationRoutes from "./modules/organizations/organization.routes.js";
import feesRoutes from "./modules/fees/fees.routes.js";
import academicYearRoutes from "./modules/academic-years/academic-year.routes.js";
import transportRoutes from "./modules/transport/transport.routes.js";
import { authenticateToken } from "./middleware/auth.middleware.js";
import { processRazorpayWebhook } from "./modules/fees/razorpay.service.js";

const app = express();

app.use(cors());

// Razorpay needs the original raw request body for signature verification.
// Register this route BEFORE express.json().
app.post(
  "/api/v1/webhooks/razorpay",
  express.raw({ type: "application/json", limit: "1mb" }),
  async (req, res) => {
    try {
      const signature = req.header("x-razorpay-signature");
      const eventId = req.header("x-razorpay-event-id");

      if (!signature || !eventId || !Buffer.isBuffer(req.body)) {
        res.status(400).json({
          success: false,
          message: "Missing webhook signature, event ID, or raw request body",
        });
        return;
      }

      await processRazorpayWebhook(req.body, signature, eventId);

      res.status(200).json({ success: true });
    } catch (error) {
      console.error("Razorpay webhook processing failed:", error);

      res.status(400).json({
        success: false,
        message: "Webhook processing failed",
      });
    }
  },
);

app.use(express.json());

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "School Management API is running",
  });
});

app.use("/api/v1/organizations", organizationRoutes);
app.use("/api/v1/academic-years", academicYearRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/fees", authenticateToken, feesRoutes);
app.use("/api/v1/students", authenticateToken, studentRoutes);
app.use("/api/v1/transport", transportRoutes);
app.use("/api/v1/institution-registrations", institutionRegistrationRoutes);

export default app;
