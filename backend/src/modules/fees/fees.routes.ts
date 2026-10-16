import { Router } from "express";
import {
  createFee,
  getFees,
  getFeeById,
  createFeeCategory,
  getFeeCategories,
  createPayment,
  getPaymentHistory,
  getFeeStatus,
  getCollectionReport,
  getPaidFeesReport,
  getStudentFeeHistory,
  getClassFeeReport,
  getPendingFeesReport,
  exportFees
} from "./fees.controller.js";

const router = Router();

router.post("/", createFee);
router.get("/", getFees);

router.get("/categories", getFeeCategories);
router.post("/categories", createFeeCategory);

router.post("/payments", createPayment);

router.get("/reports/collection", getCollectionReport);
router.get("/reports/paid", getPaidFeesReport);
router.get("/reports/student/:studentId", getStudentFeeHistory);
router.get("/reports/class/:className", getClassFeeReport);
router.get("/reports/pending", getPendingFeesReport);

router.get("/export", exportFees);

router.get("/:feeId/payments", getPaymentHistory);
router.get("/:id/status", getFeeStatus);
router.get("/:id", getFeeById);

export default router;