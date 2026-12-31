import { Request, Response } from "express";
import {
  createRazorpayOrder,
  getMyFees,
  verifyRazorpayPayment,
  RazorpayServiceError
} from "./razorpay.service.js";

import {
  razorpayOrderSchema,
  razorpayVerificationSchema
} from "./fees.schema.js";

import {
  createFeeService,
  getFeesService,
  getFeeByIdService,
  createFeeCategoryService,
  getFeeCategoriesService,
  createPaymentService,
  getPaymentHistoryService,
  getFeeStatusService,
  getCollectionReportService,
  getPaidFeesReportService,
  getStudentFeeHistoryService,
  getClassFeeReportService,
  getPendingFeesReportService,
  getFeeExportService,
  FeeServiceError
} from "./fees.service.js";

import {
  createFeeSchema,
  createFeeCategorySchema,
  createPaymentSchema,
  collectionReportQuerySchema,
  feeListQuerySchema,
  feeIdSchema,
  paymentHistoryParamsSchema,
  classFeeReportParamsSchema,
  studentFeeHistoryParamsSchema
} from "./fees.schema.js";

import { Prisma } from "@prisma/client";

function sendError(res: Response, error: unknown) {
  console.error("Fees API error:", error);

  if (error instanceof FeeServiceError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return res.status(409).json({
      success: false,
      message: "A record with those values already exists"
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2003"
  ) {
    return res.status(400).json({
      success: false,
      message: "Referenced record does not exist"
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
}

export async function createFee(req: Request, res: Response) {
  try {
    const result = createFeeSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee data",
        errors: result.error.issues
      });
    }

    const fee = await createFeeService(
      result.data,
      req.user!
    );

    return res.status(201).json({
      success: true,
      data: fee
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getFees(req: Request, res: Response) {
  try {
    const result = feeListQuerySchema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee filters",
        errors: result.error.issues
      });
    }

    const fees = await getFeesService(
      result.data,
      req.user!
    );

    return res.status(200).json({
      success: true,
      data: fees
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getFeeById(
  req: Request<{ id: string }>,
  res: Response
) {
  try {
    const result = feeIdSchema.safeParse(req.params.id);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee ID",
        errors: result.error.issues
      });
    }

    const fee = await getFeeByIdService(
      result.data,
      req.user!
    );

    return res.status(200).json({
      success: true,
      data: fee
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function createFeeCategory(
  req: Request,
  res: Response
) {
  try {
    const result = createFeeCategorySchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee category data",
        errors: result.error.issues
      });
    }

    const category = await createFeeCategoryService(result.data);

    return res.status(201).json({
      success: true,
      data: category
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getFeeCategories(
  req: Request,
  res: Response
) {
  try {
    const categories = await getFeeCategoriesService();

    return res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function createPayment(
  req: Request,
  res: Response
) {
  try {
    const result = createPaymentSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment data",
        errors: result.error.issues
      });
    }

    const payment = await createPaymentService(
      result.data,
      req.user!
    );

    return res.status(201).json({
      success: true,
      data: payment
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getPaymentHistory(
  req: Request<{ feeId: string }>,
  res: Response
) {
  try {
    const result = paymentHistoryParamsSchema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee ID",
        errors: result.error.issues
      });
    }

    const payments = await getPaymentHistoryService(
      result.data.feeId,
      req.user!
    );

    return res.status(200).json({
      success: true,
      data: payments
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getFeeStatus(
  req: Request<{ id: string }>,
  res: Response
) {
  try {
    const result = feeIdSchema.safeParse(req.params.id);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee ID",
        errors: result.error.issues
      });
    }

    const fee = await getFeeStatusService(
      result.data,
      req.user!
    );

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: fee
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getCollectionReport(
  req: Request,
  res: Response
) {
  try {
    const result = collectionReportQuerySchema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid date range",
        errors: result.error.issues
      });
    }

    const payments = await getCollectionReportService(
      result.data.from,
      result.data.to,
      req.user!
    );

    return res.status(200).json({
      success: true,
      data: payments
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getPaidFeesReport(
  req: Request,
  res: Response
) {
  try {
    const fees = await getPaidFeesReportService(req.user!);

    return res.status(200).json({
      success: true,
      data: fees
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getStudentFeeHistory(
  req: Request<{ studentId: string }>,
  res: Response
) {
  try {
    const result = studentFeeHistoryParamsSchema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
        errors: result.error.issues
      });
    }

    const fees = await getStudentFeeHistoryService(
      result.data.studentId,
      req.user!
    );

    return res.status(200).json({
      success: true,
      data: fees
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getClassFeeReport(
  req: Request<{ className: string }>,
  res: Response
) {
  try {
    const result = classFeeReportParamsSchema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid class name",
        errors: result.error.issues
      });
    }

    const fees = await getClassFeeReportService(
      result.data.className,
      req.user!
    );

    return res.status(200).json({
      success: true,
      data: fees
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function exportFees(
  req: Request,
  res: Response
) {
  try {
    const csv = await getFeeExportService(req.user!);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=fees.csv"
    );

    return res.status(200).send(csv);
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getPendingFeesReport(
  req: Request,
  res: Response
) {
  try {
    const fees = await getPendingFeesReportService(req.user!);

    return res.status(200).json({
      success: true,
      data: fees
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getMyFeesController(req: Request, res: Response) {
  try {
    const data = await getMyFees(req.user!);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    if (error instanceof RazorpayServiceError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    return sendError(res, error);
  }
}

export async function createRazorpayPaymentOrder(req: Request, res: Response) {
  const parsed = razorpayOrderSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment order data",
      errors: parsed.error.issues
    });
  }

  try {
    const data = await createRazorpayOrder(
      parsed.data.feeId,
      req.user!,
      parsed.data.amount
    );

    return res.status(201).json({ success: true, data });
  } catch (error) {
    if (error instanceof RazorpayServiceError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    return sendError(res, error);
  }
}

export async function verifyRazorpayPaymentController(req: Request, res: Response) {
  const parsed = razorpayVerificationSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment verification data"
    });
  }

  try {
    const data = await verifyRazorpayPayment(parsed.data, req.user!);

    return res.status(200).json({
      success: true,
      data: { verified: true, fee: data }
    });
  } catch (error) {
    if (error instanceof RazorpayServiceError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    return sendError(res, error);
  }
}