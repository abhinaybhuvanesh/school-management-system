import {
  createHmac,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";

type AuthUser = {
  userId: string;
  role: string;
  organizationId: string | null;
  branchId: string | null;
};

export class RazorpayServiceError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "RazorpayServiceError";
  }
}

function credentials() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new RazorpayServiceError(
      503,
      "Razorpay is not configured",
    );
  }

  return { keyId, keySecret };
}

async function razorpayRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const { keyId, keySecret } = credentials();

  let response: Response;

  try {
    response = await fetch(
      `https://api.razorpay.com/v1${path}`,
      {
        ...init,
        signal: init?.signal ?? AbortSignal.timeout(10_000),
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${keyId}:${keySecret}`,
          ).toString("base64")}`,
          "Content-Type": "application/json",
          ...init?.headers,
        },
      },
    );
  } catch {
    throw new RazorpayServiceError(
      502,
      "Unable to contact Razorpay",
    );
  }

  if (!response.ok) {
    const errorBody = await response.text();

    console.error("Razorpay API error:", {
      status: response.status,
      response: errorBody.slice(0, 1000),
    });

    throw new RazorpayServiceError(
      502,
      "Razorpay request failed. Check backend logs.",
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new RazorpayServiceError(
      502,
      "Invalid response from Razorpay",
    );
  }
}

function amountInPaise(amount: Prisma.Decimal): number {
  const paise = amount.mul(100);

  if (
    !paise.isInteger() ||
    !paise.greaterThan(0) ||
    paise.greaterThan(Number.MAX_SAFE_INTEGER)
  ) {
    throw new RazorpayServiceError(
      400,
      "Fee amount must be a positive, valid whole number of paise",
    );
  }

  return Number(paise.toFixed(0));
}

/* =========================================================
   FEE PAYMENT ACCESS CONTROL
   Supports:
   - PARENT
   - STUDENT
   - SUPER_ADMIN
   - BRANCH_ADMIN
   ========================================================= */

type FeePaymentAccessRecord = {
  branchId: string;
  student: {
    userId: string | null;
    branchId: string;
    guardians: { userId: string | null }[];
  };
  branch: {
    organizationId: string;
  };
};

function assertFeePaymentAccess(
  fee: FeePaymentAccessRecord,
  user: AuthUser,
): void {
  const isPayer =
    user.role === "PARENT" || user.role === "STUDENT";

  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const isBranchAdmin = user.role === "BRANCH_ADMIN";

  if (!isPayer && !isSuperAdmin && !isBranchAdmin) {
    throw new RazorpayServiceError(
      403,
      "Access denied for this fee",
    );
  }

  if (fee.branchId !== fee.student.branchId) {
    throw new RazorpayServiceError(
      403,
      "Fee and student branch do not match",
    );
  }

  if (
    user.organizationId &&
    fee.branch.organizationId !== user.organizationId
  ) {
    throw new RazorpayServiceError(
      403,
      "Access denied for this organization",
    );
  }

  // Parent and Student ownership validation.
  if (isPayer) {
    if (!user.branchId) {
      throw new RazorpayServiceError(
        403,
        "Your account is not assigned to a branch",
      );
    }

    const ownsFee =
      fee.student.userId === user.userId ||
      fee.student.guardians.some(
        (guardian) => guardian.userId === user.userId,
      );

    if (!ownsFee || fee.branchId !== user.branchId) {
      throw new RazorpayServiceError(
        403,
        "Access denied for this fee",
      );
    }

    return;
  }

  // Branch Admin can only initiate payment for their own branch.
  if (isBranchAdmin) {
    if (!user.branchId || fee.branchId !== user.branchId) {
      throw new RazorpayServiceError(
        403,
        "You can only initiate payments for fees in your assigned branch",
      );
    }
  }

  // Super Admin can access fees across branches.
  // If organizationId is present, the organization check above applies.
}

async function assertCanInitiateFeePayment(
  feeId: string,
  user: AuthUser,
) {
  const fee = await prisma.fee.findUnique({
    where: { id: feeId },
    include: {
      student: {
        select: {
          userId: true,
          branchId: true,
          guardians: {
            select: { userId: true },
          },
        },
      },
      branch: {
        select: { organizationId: true },
      },
    },
  });

  if (!fee) {
    throw new RazorpayServiceError(
      404,
      "Fee not found",
    );
  }

  assertFeePaymentAccess(fee, user);

  return fee;
}

/* =========================================================
   PARENT / STUDENT MY FEES
   ========================================================= */

export async function getMyFees(user: AuthUser) {
  if (user.role !== "PARENT" && user.role !== "STUDENT") {
    throw new RazorpayServiceError(
      403,
      "Only parent or student accounts can view personal fees",
    );
  }

  if (!user.branchId) {
    throw new RazorpayServiceError(
      403,
      "Your account is not assigned to a branch",
    );
  }

  const fees = await prisma.fee.findMany({
    where: {
      branchId: user.branchId,
      ...(user.organizationId
        ? {
            branch: {
              organizationId: user.organizationId,
            },
          }
        : {}),
      OR: [
        {
          student: {
            userId: user.userId,
          },
        },
        {
          student: {
            guardians: {
              some: {
                userId: user.userId,
              },
            },
          },
        },
      ],
    },
    include: {
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          lastName: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      academicYear: {
        select: {
          id: true,
          name: true,
        },
      },
      payments: {
        select: {
          amount: true,
        },
      },
    },
    orderBy: [
      { createdAt: "desc" },
      { id: "asc" },
    ],
  });

  return fees.flatMap((fee) => {
    const paid = fee.payments.reduce(
      (total, payment) =>
        total.plus(payment.amount),
      new Prisma.Decimal(0),
    );

    const balance = new Prisma.Decimal(fee.amount).minus(paid);

    if (!balance.greaterThan(0)) {
      return [];
    }

    return [
      {
        feeId: fee.id,
        student: fee.student,
        category: fee.category,
        academicYear: fee.academicYear,
        totalAmount: fee.amount.toFixed(2),
        paidAmount: paid.toFixed(2),
        balance: balance.toFixed(2),
        status: fee.status,
      },
    ];
  });
}

/* =========================================================
   CREATE RAZORPAY ORDER
   ========================================================= */

export async function createRazorpayOrder(
  feeId: string,
  user: AuthUser,
  requestedAmount: string | number,
) {
  // Validate the requested payment amount.
  let selectedAmount: Prisma.Decimal;

  try {
    selectedAmount = new Prisma.Decimal(requestedAmount);
  } catch {
    throw new RazorpayServiceError(
      400,
      "Please enter a valid payment amount",
    );
  }

  if (!selectedAmount.isFinite() || !selectedAmount.greaterThan(0)) {
    throw new RazorpayServiceError(
      400,
      "Payment amount must be greater than zero",
    );
  }

  // Validate whole paise (maximum 2 decimal places).
  const amount = amountInPaise(selectedAmount);

  // Validate user, fee ownership, branch and organization.
  await assertCanInitiateFeePayment(feeId, user);

  return prisma.$transaction(
    async (tx) => {
      // Lock the fee row to prevent concurrent order creation.
      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id"
        FROM "Fee"
        WHERE "id" = ${feeId}
        FOR UPDATE
      `;

      // Re-read fee after acquiring the lock.
      const fee = await tx.fee.findUnique({
        where: { id: feeId },
        include: {
          student: {
            select: {
              userId: true,
              branchId: true,
              guardians: {
                select: {
                  userId: true,
                },
              },
            },
          },
          branch: {
            select: {
              organizationId: true,
            },
          },
        },
      });

      if (!fee) {
        throw new RazorpayServiceError(
          404,
          "Fee not found",
        );
      }

      // Re-check access inside the transaction.
      assertFeePaymentAccess(fee, user);

      const paid = await tx.payment.aggregate({
        where: { feeId },
        _sum: { amount: true },
      });

      const remaining = new Prisma.Decimal(fee.amount).minus(
        paid._sum.amount ?? 0,
      );

      if (!remaining.greaterThan(0)) {
        throw new RazorpayServiceError(
          400,
          "Fee has no remaining balance",
        );
      }

      // The selected amount cannot exceed the remaining balance.
      if (selectedAmount.greaterThan(remaining)) {
        throw new RazorpayServiceError(
          400,
          `Payment amount cannot exceed the remaining balance of ₹${remaining.toFixed(2)}`,
        );
      }

      // Check for an existing active order.
      const existing = await tx.razorpayPaymentOrder.findFirst({
        where: {
          feeId,
          status: "CREATED",
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      if (existing) {
        if (existing.initiatedByUserId !== user.userId) {
          throw new RazorpayServiceError(
            409,
            "A payment order is already in progress for this fee",
          );
        }

        if (
          !existing.amount.equals(selectedAmount) ||
          existing.currency !== "INR"
        ) {
          throw new RazorpayServiceError(
            409,
            "A different payment order is already in progress. Please complete or close that checkout before trying again.",
          );
        }

        const { keyId } = credentials();

        return {
          orderId: existing.razorpayOrderId,
          amount,
          currency: "INR",
          keyId,
          feeId,
        };
      }

      // Create a Razorpay order for the selected amount only.
      const providerOrder = await razorpayRequest<{
        id: string;
        amount: number;
        currency: string;
      }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          amount,
          currency: "INR",
          receipt: randomUUID(),
          notes: {
            feeId,
            requestedAmount: selectedAmount.toFixed(2),
          },
        }),
      });

      if (
        !providerOrder.id ||
        providerOrder.amount !== amount ||
        providerOrder.currency !== "INR"
      ) {
        throw new RazorpayServiceError(
          502,
          "Razorpay returned an unexpected order",
        );
      }

      await tx.razorpayPaymentOrder.create({
        data: {
          feeId,
          initiatedByUserId: user.userId,
          razorpayOrderId: providerOrder.id,
          amount: selectedAmount,
          currency: "INR",
        },
      });

      const { keyId } = credentials();

      return {
        orderId: providerOrder.id,
        amount,
        currency: "INR",
        keyId,
        feeId,
      };
    },
    { timeout: 20_000 },
  );
}

/* =========================================================
   RAZORPAY SIGNATURE VERIFICATION
   ========================================================= */

function signatureMatches(
  orderId: string,
  paymentId: string,
  signature: string,
): boolean {
  const { keySecret } = credentials();

  if (!/^[a-fA-F0-9]{64}$/.test(signature)) {
    return false;
  }

  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest();

  const received = Buffer.from(signature, "hex");

  return (
    received.length === expected.length &&
    timingSafeEqual(received, expected)
  );
}

/* =========================================================
   CONFIRM CAPTURED PAYMENT
   ========================================================= */

async function confirmCapturedPayment(
  tx: Prisma.TransactionClient,
  orderId: string,
  paymentId: string,
) {
  const order = await tx.razorpayPaymentOrder.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    throw new RazorpayServiceError(
      404,
      "Payment order not found",
    );
  }

  await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id"
    FROM "Fee"
    WHERE "id" = ${order.feeId}
    FOR UPDATE
  `;

  const current = await tx.razorpayPaymentOrder.findUnique({
    where: { id: order.id },
  });

  if (!current) {
    throw new RazorpayServiceError(
      404,
      "Payment order not found",
    );
  }

  const fee = await tx.fee.findUnique({
    where: { id: current.feeId },
  });

  if (!fee) {
    throw new RazorpayServiceError(
      404,
      "Fee not found",
    );
  }

  const existing = await tx.payment.findUnique({
    where: {
      razorpayPaymentId: paymentId,
    },
  });

  // Idempotency: already verified payment.
  if (current.status === "VERIFIED") {
    if (
      current.razorpayPaymentId !== paymentId ||
      !existing ||
      existing.feeId !== current.feeId ||
      !existing.amount.equals(current.amount)
    ) {
      throw new RazorpayServiceError(
        409,
        "Payment records need reconciliation",
      );
    }

    return tx.fee.findUnique({
      where: { id: fee.id },
      select: {
        id: true,
        status: true,
      },
    });
  }

  if (current.status !== "CREATED") {
    throw new RazorpayServiceError(
      409,
      "Payment order is not available",
    );
  }

  if (existing) {
    if (
      existing.feeId !== current.feeId ||
      !existing.amount.equals(current.amount) ||
      current.razorpayPaymentId !== paymentId
    ) {
      throw new RazorpayServiceError(
        409,
        "Existing payment does not match the order",
      );
    }
  } else {
    const paid = await tx.payment.aggregate({
      where: {
        feeId: current.feeId,
      },
      _sum: {
        amount: true,
      },
    });

    const newTotal = (
      paid._sum.amount ?? new Prisma.Decimal(0)
    ).plus(current.amount);

    if (newTotal.greaterThan(fee.amount)) {
      throw new RazorpayServiceError(
        409,
        "Payment exceeds the remaining fee balance",
      );
    }

    await tx.payment.create({
      data: {
        feeId: current.feeId,
        amount: current.amount,
        paymentDate: new Date(),
        razorpayPaymentId: paymentId,
      },
    });
  }

  const paid = await tx.payment.aggregate({
    where: {
      feeId: current.feeId,
    },
    _sum: {
      amount: true,
    },
  });

  const totalPaid =
    paid._sum.amount ?? new Prisma.Decimal(0);

  if (totalPaid.greaterThan(fee.amount)) {
    throw new RazorpayServiceError(
      409,
      "Payments exceed the fee amount",
    );
  }

  await tx.razorpayPaymentOrder.update({
    where: {
      id: current.id,
    },
    data: {
      status: "VERIFIED",
      razorpayPaymentId: paymentId,
      signatureVerifiedAt:
        current.signatureVerifiedAt ?? new Date(),
    },
  });

  return tx.fee.update({
    where: {
      id: fee.id,
    },
    data: {
      status: totalPaid.greaterThanOrEqualTo(fee.amount)
        ? "PAID"
        : "PARTIALLY_PAID",
    },
    select: {
      id: true,
      status: true,
    },
  });
}

/* =========================================================
   VERIFY RAZORPAY PAYMENT
   ========================================================= */

export async function verifyRazorpayPayment(
  input: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  },
  user: AuthUser,
) {
  // Verify Razorpay HMAC signature.
  if (
    !signatureMatches(
      input.razorpay_order_id,
      input.razorpay_payment_id,
      input.razorpay_signature,
    )
  ) {
    throw new RazorpayServiceError(
      400,
      "Payment signature verification failed",
    );
  }

  // Only the user who initiated this order can verify it.
  const order = await prisma.razorpayPaymentOrder.findFirst({
    where: {
      razorpayOrderId: input.razorpay_order_id,
      initiatedByUserId: user.userId,
    },
  });

  if (!order) {
    throw new RazorpayServiceError(
      404,
      "Payment order not found",
    );
  }

  // Re-check that this user is still authorized for this fee.
  await assertCanInitiateFeePayment(order.feeId, user);

  // Verify payment directly with Razorpay.
  const providerPayment = await razorpayRequest<{
    id: string;
    order_id: string;
    amount: number;
    currency: string;
    status: string;
  }>(
    `/payments/${encodeURIComponent(input.razorpay_payment_id)}`,
  );

  if (
    providerPayment.id !== input.razorpay_payment_id ||
    providerPayment.order_id !== order.razorpayOrderId ||
    providerPayment.amount !== amountInPaise(order.amount) ||
    providerPayment.currency !== order.currency ||
    providerPayment.status !== "captured"
  ) {
    throw new RazorpayServiceError(
      400,
      "Payment is not captured for this order",
    );
  }

  return prisma.$transaction((tx) =>
    confirmCapturedPayment(
      tx,
      order.id,
      input.razorpay_payment_id,
    ),
  );
}

/* =========================================================
   WEBHOOK SIGNATURE VERIFICATION
   ========================================================= */

function webhookSignatureMatches(
  rawBody: Buffer,
  signature: string,
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (
    !secret ||
    !/^[a-fA-F0-9]{64}$/.test(signature)
  ) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(rawBody)
    .digest();

  const received = Buffer.from(signature, "hex");

  return (
    received.length === expected.length &&
    timingSafeEqual(received, expected)
  );
}

/* =========================================================
   RAZORPAY WEBHOOK PROCESSING
   Supports payment.captured
   ========================================================= */

export async function processRazorpayWebhook(
  rawBody: Buffer,
  signature: string,
  eventId: string,
) {
  if (!webhookSignatureMatches(rawBody, signature)) {
    throw new RazorpayServiceError(
      400,
      "Invalid webhook signature",
    );
  }

  let event: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
        };
      };
    };
  };

  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw new RazorpayServiceError(
      400,
      "Invalid webhook payload",
    );
  }

  if (!event.event) {
    throw new RazorpayServiceError(
      400,
      "Missing webhook event type",
    );
  }

  const previous = await prisma.razorpayWebhookEvent.findUnique({
    where: { eventId },
  });

  if (previous?.processedAt) {
    return {
      received: true,
      duplicate: true,
    };
  }

  const supportedEvents = ["payment.captured"];

  let providerPayment: {
    id: string;
    order_id: string;
    amount: number;
    currency: string;
    status: string;
  } | null = null;

  if (supportedEvents.includes(event.event)) {
    const payment = event.payload?.payment?.entity;

    if (!payment?.id || !payment.order_id) {
      throw new RazorpayServiceError(
        400,
        "Missing payment details in webhook",
      );
    }

    providerPayment = await razorpayRequest<{
      id: string;
      order_id: string;
      amount: number;
      currency: string;
      status: string;
    }>(
      `/payments/${encodeURIComponent(payment.id)}`,
    );

    if (
      providerPayment.id !== payment.id ||
      providerPayment.order_id !== payment.order_id ||
      providerPayment.status !== "captured"
    ) {
      throw new RazorpayServiceError(
        400,
        "Payment is not confirmed as captured",
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      INSERT INTO "RazorpayWebhookEvent"
        ("id", "eventId", "eventType")
      VALUES
        (${randomUUID()}, ${eventId}, ${event.event!})
      ON CONFLICT ("eventId") DO NOTHING
    `;

    const events = await tx.$queryRaw<
      Array<{
        id: string;
        processedAt: Date | null;
      }>
    >`
      SELECT "id", "processedAt"
      FROM "RazorpayWebhookEvent"
      WHERE "eventId" = ${eventId}
      FOR UPDATE
    `;

    const currentEvent = events[0];

    if (!currentEvent) {
      throw new RazorpayServiceError(
        500,
        "Unable to register webhook event",
      );
    }

    if (currentEvent.processedAt) {
      return {
        received: true,
        duplicate: true,
      };
    }

    // Unsupported event types are safely recorded and ignored.
    if (!providerPayment) {
      await tx.razorpayWebhookEvent.update({
        where: {
          id: currentEvent.id,
        },
        data: {
          processedAt: new Date(),
        },
      });

      return {
        received: true,
        ignored: true,
      };
    }

    const order = await tx.razorpayPaymentOrder.findUnique({
      where: {
        razorpayOrderId: providerPayment.order_id,
      },
    });

    if (!order) {
      throw new RazorpayServiceError(
        404,
        "Matching payment order not found",
      );
    }

    if (
      providerPayment.amount !== amountInPaise(order.amount) ||
      providerPayment.currency !== order.currency
    ) {
      throw new RazorpayServiceError(
        400,
        "Captured payment does not match the order",
      );
    }

    await confirmCapturedPayment(
      tx,
      order.id,
      providerPayment.id,
    );

    await tx.razorpayWebhookEvent.update({
      where: {
        id: currentEvent.id,
      },
      data: {
        processedAt: new Date(),
      },
    });

    return {
      received: true,
      processed: true,
    };
  });
}