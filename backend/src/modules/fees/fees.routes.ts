
import { Router } from "express";
import { authorize } from "../../middleware/authorize.middleware.js";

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
  exportFees,
  getMyFeesController,
  createRazorpayPaymentOrder,
  verifyRazorpayPaymentController,
} from "./fees.controller.js";

const router = Router();

/* =========================================================
   ROLE-BASED ACCESS
   ========================================================= */

// School fee administration.
const feeAdmin = authorize(
  "SUPER_ADMIN",
  "BRANCH_ADMIN",
);

// Personal fee access for parents and students.
const feePayer = authorize(
  "PARENT",
  "STUDENT",
);

// Online payments can be initiated by both administrators
// and parents/students.
// Actual fee ownership, branch and organization checks
// are performed inside razorpay.service.ts.
const feeOnlinePayment = authorize(
  "PARENT",
  "STUDENT",
  "SUPER_ADMIN",
  "BRANCH_ADMIN",
);

/* =========================================================
   PARENT / STUDENT FEES
   ========================================================= */

// View personal outstanding fees.
router.get(
  "/my",
  feePayer,
  getMyFeesController,
);

/* =========================================================
   RAZORPAY ONLINE PAYMENTS
   ========================================================= */

// Create Razorpay order.
router.post(
  "/payments/razorpay/orders",
  feeOnlinePayment,
  createRazorpayPaymentOrder,
);

// Verify Razorpay payment.
router.post(
  "/payments/razorpay/verify",
  feeOnlinePayment,
  verifyRazorpayPaymentController,
);

/* =========================================================
   FEE MANAGEMENT
   ========================================================= */

// Fee listing and management.
router.get(
  "/",
  feeAdmin,
  getFees,
);

router.get(
  "/categories",
  feeAdmin,
  getFeeCategories,
);

router.post(
  "/categories",
  feeAdmin,
  createFeeCategory,
);

router.post(
  "/",
  feeAdmin,
  createFee,
);

// Manual payment recording remains unchanged.
router.post(
  "/payments",
  feeAdmin,
  createPayment,
);

/* =========================================================
   FEE REPORTS
   ========================================================= */

router.get(
  "/reports/collection",
  feeAdmin,
  getCollectionReport,
);

router.get(
  "/reports/paid",
  feeAdmin,
  getPaidFeesReport,
);

router.get(
  "/reports/student/:studentId",
  feeAdmin,
  getStudentFeeHistory,
);

router.get(
  "/reports/class/:className",
  feeAdmin,
  getClassFeeReport,
);

router.get(
  "/reports/pending",
  feeAdmin,
  getPendingFeesReport,
);

router.get(
  "/export",
  feeAdmin,
  exportFees,
);

/* =========================================================
   INDIVIDUAL FEE DETAILS
   ========================================================= */

router.get(
  "/:feeId/payments",
  feeAdmin,
  getPaymentHistory,
);

router.get(
  "/:id/status",
  feeAdmin,
  getFeeStatus,
);

router.get(
  "/:id",
  feeAdmin,
  getFeeById,
);

export default router;
