import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes.js";
import studentRoutes from "./modules/students/student.routes.js";
const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "School Management API is running"
  });
});
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/students", studentRoutes);
export default app;