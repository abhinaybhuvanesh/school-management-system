import { z } from "zod";

export const createFeeSchema = z.object({
  studentId: z.string().uuid(),
  categoryId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  branchId: z.string().uuid(),
  amount: z.number().positive(),
  status: z.string().trim().min(1)
});

export const createFeeCategorySchema = z.object({
  name: z.string().trim().min(1)
});

export const createPaymentSchema = z.object({
  feeId: z.string().uuid(),
  amount: z.number().positive(),
  paymentDate: z.coerce.date(),
  method: z.enum([
    "UPI",
    "BANK_TRANSFER",
    "CASH",
    "CARD",
    "CHEQUE"
  ]),
  referenceNumber: z.string().trim().optional()
});

export const collectionReportQuerySchema = z.object({
  from: z.coerce.date(),
  to: z.coerce.date()
}).refine((data) => data.to >= data.from, {
  message: "To date must be on or after from date",
  path: ["to"]
});

export const feeListQuerySchema = z.object({
  studentId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  academicYearId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  status: z.string().trim().min(1).optional()
});

export const feeIdSchema = z.string().uuid();

export const paymentHistoryParamsSchema = z.object({
  feeId: z.string().uuid()
});

export const classFeeReportParamsSchema = z.object({
  className: z.string().trim().min(1)
});

export const studentFeeHistoryParamsSchema = z.object({
  studentId: z.string().uuid()
});

export const razorpayOrderSchema = z.object({
  feeId: z.string().uuid(),
  amount: z.number()
    .positive()
    .refine(
      (value) => Number.isInteger(value * 100),
      "Amount can have a maximum of 2 decimal places"
    )
});

export const razorpayVerificationSchema = z.object({
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().regex(/^[a-fA-F0-9]{64}$/)
});