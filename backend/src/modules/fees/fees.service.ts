import { prisma } from "../../config/prisma.js";
import { Prisma } from "@prisma/client";

type AuthUser = {
  userId: string;
  role: string;
  branchId: string | null;
};

export class FeeServiceError extends Error {
  constructor(
    public readonly statusCode: 400 | 403 | 404,
    message: string
  ) {
    super(message);
    this.name = "FeeServiceError";
  }
}

function escapeCsvValue(value: string | number) {
  const stringValue = String(value);

  if (
    stringValue.includes(",") ||
    stringValue.includes('"') ||
    stringValue.includes("\n")
  ) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

function isSuperAdmin(user: AuthUser) {
  return user.role === "SUPER_ADMIN";
}

function getBranchFilter(user: AuthUser) {
  if (isSuperAdmin(user)) {
    return {};
  }

  if (!user.branchId) {
    throw new FeeServiceError(
      403,
      "User is not assigned to a branch"
    );
  }

  return {
    branchId: user.branchId
  };
}

function validateBranchAccess(
  branchId: string,
  user: AuthUser
) {
  if (isSuperAdmin(user)) {
    return;
  }

  if (!user.branchId) {
    throw new FeeServiceError(
      403,
      "User is not assigned to a branch"
    );
  }

  if (branchId !== user.branchId) {
    throw new FeeServiceError(
      403,
      "Access denied for this branch"
    );
  }
}

async function ensureFeeReferencesExist(
  transaction: Prisma.TransactionClient,
  studentId: string,
  categoryId: string,
  academicYearId: string,
  branchId: string
) {
  const student = await transaction.student.findUnique({
    where: { id: studentId },
    select: {
      id: true,
      branchId: true
    }
  });

  if (!student) {
    throw new FeeServiceError(
      400,
      "studentId does not reference an existing student"
    );
  }

  if (student.branchId !== branchId) {
    throw new FeeServiceError(
      400,
      "Student does not belong to the selected branch"
    );
  }

  if (
    !(await transaction.feeCategory.findUnique({
      where: { id: categoryId },
      select: { id: true }
    }))
  ) {
    throw new FeeServiceError(
      400,
      "categoryId does not reference an existing fee category"
    );
  }

  if (
    !(await transaction.academicYear.findUnique({
      where: { id: academicYearId },
      select: { id: true }
    }))
  ) {
    throw new FeeServiceError(
      400,
      "academicYearId does not reference an existing academic year"
    );
  }

  if (
    !(await transaction.branch.findUnique({
      where: { id: branchId },
      select: { id: true }
    }))
  ) {
    throw new FeeServiceError(
      400,
      "branchId does not reference an existing branch"
    );
  }
}

async function ensureStudentExists(
  studentId: string,
  user: AuthUser
) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: {
      id: true,
      branchId: true
    }
  });

  if (!student) {
    throw new FeeServiceError(404, "Student not found");
  }

  validateBranchAccess(student.branchId, user);

  return student;
}

async function ensureFeeExists(
  transaction: Prisma.TransactionClient,
  feeId: string,
  user: AuthUser
) {
  const fee = await transaction.fee.findUnique({
    where: { id: feeId },
    select: {
      id: true,
      branchId: true
    }
  });

  if (!fee) {
    throw new FeeServiceError(404, "Fee not found");
  }

  validateBranchAccess(fee.branchId, user);

  return fee;
}

export async function createFeeService(
  data: {
    studentId: string;
    categoryId: string;
    academicYearId: string;
    branchId: string;
    amount: number;
    status: string;
  },
  user: AuthUser
) {
  validateBranchAccess(data.branchId, user);

  return prisma.$transaction(async (transaction) => {
    await ensureFeeReferencesExist(
      transaction,
      data.studentId,
      data.categoryId,
      data.academicYearId,
      data.branchId
    );

    const existingFee = await transaction.fee.findFirst({
      where: {
        studentId: data.studentId,
        categoryId: data.categoryId,
        academicYearId: data.academicYearId,
        branchId: data.branchId
      }
    });

    if (existingFee) {
      throw new FeeServiceError(
        400,
        "A fee already exists for this student, category, academic year, and branch."
      );
    }

    return transaction.fee.create({
      data: {
        studentId: data.studentId,
        categoryId: data.categoryId,
        academicYearId: data.academicYearId,
        branchId: data.branchId,
        amount: data.amount,
        status: data.status
      }
    });
  });
}

export async function getFeesService(
  filters: {
    studentId?: string;
    categoryId?: string;
    academicYearId?: string;
    branchId?: string;
    status?: string;
  },
  user: AuthUser
) {
  const branchFilter = getBranchFilter(user);

  const where: Prisma.FeeWhereInput = {
    studentId: filters.studentId,
    categoryId: filters.categoryId,
    academicYearId: filters.academicYearId,
    status: filters.status,
    ...branchFilter
  };

  // SUPER_ADMIN can filter by any branch.
  if (isSuperAdmin(user) && filters.branchId) {
    where.branchId = filters.branchId;
  }

 const fees = await prisma.fee.findMany({
  where,
  include: {
    student: {
      select: {
        id: true,
        admissionNumber: true,
        firstName: true,
        lastName: true,
        className: true,
        section: true
      }
    },
    category: {
      select: {
        id: true,
        name: true
      }
    },
    academicYear: {
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true
      }
    }
  },
  orderBy: {
    createdAt: "desc"
  }
});

  return fees;
}

export async function getFeeByIdService(
  id: string,
  user: AuthUser
) {
  const fee = await prisma.fee.findFirst({
    where: {
      id,
      ...getBranchFilter(user)
    }
  });

  if (!fee) {
    throw new FeeServiceError(404, "Fee not found");
  }

  return fee;
}

export async function createFeeCategoryService(data: {
  name: string;
}) {
  const category = await prisma.feeCategory.create({
    data: {
      name: data.name
    }
  });

  return category;
}

export async function getFeeCategoriesService() {
  return prisma.feeCategory.findMany({
    orderBy: {
      name: "asc"
    }
  });
}

export async function createPaymentService(
  data: {
    feeId: string;
    amount: number;
    paymentDate: Date;
  },
  user: AuthUser
) {
  return prisma.$transaction(async (transaction) => {
    await ensureFeeExists(
      transaction,
      data.feeId,
      user
    );

    const payment = await transaction.payment.create({
      data: {
        feeId: data.feeId,
        amount: data.amount,
        paymentDate: data.paymentDate
      }
    });

    const fee = await transaction.fee.findUnique({
      where: {
        id: data.feeId
      }
    });

    if (!fee) {
      throw new FeeServiceError(404, "Fee not found");
    }

    const paymentTotal = await transaction.payment.aggregate({
      where: {
        feeId: data.feeId
      },
      _sum: {
        amount: true
      }
    });

    const paidAmount = Number(paymentTotal._sum.amount ?? 0);
    const feeAmount = Number(fee.amount);

    if (paidAmount >= feeAmount) {
      await transaction.fee.update({
        where: {
          id: data.feeId
        },
        data: {
          status: "PAID"
        }
      });
    }

    return payment;
  });
}
export async function getPaymentHistoryService(
  feeId: string,
  user: AuthUser
) {
  const fee = await prisma.fee.findFirst({
    where: {
      id: feeId,
      ...getBranchFilter(user)
    },
    select: {
      id: true
    }
  });

  if (!fee) {
    throw new FeeServiceError(404, "Fee not found");
  }

  const payments = await prisma.payment.findMany({
    where: {
      feeId
    },
    orderBy: {
      paymentDate: "desc"
    }
  });

  return payments;
}

export async function getFeeStatusService(
  id: string,
  user: AuthUser
) {
  const fee = await prisma.fee.findFirst({
    where: {
      id,
      ...getBranchFilter(user)
    },
    select: {
      id: true,
      status: true
    }
  });

  if (!fee) {
    throw new FeeServiceError(404, "Fee not found");
  }

  return fee;
}

export async function getCollectionReportService(
  from: Date,
  to: Date,
  user: AuthUser
) {
  const payments = await prisma.payment.findMany({
    where: {
      paymentDate: {
        gte: from,
        lte: to
      },
      fee: getBranchFilter(user)
    },
    orderBy: {
      paymentDate: "asc"
    }
  });

  return payments;
}

export async function getPaidFeesReportService(
  user: AuthUser
) {
  const fees = await prisma.fee.findMany({
    where: getBranchFilter(user),
    include: {
      payments: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  const paidFees = fees
    .map((fee) => {
      const paidAmount = fee.payments.reduce(
        (total, payment) =>
          total + Number(payment.amount),
        0
      );

      const totalAmount = Number(fee.amount);
      const dueAmount = totalAmount - paidAmount;

      return {
        feeId: fee.id,
        studentId: fee.studentId,
        totalAmount,
        paidAmount,
        dueAmount
      };
    })
    .filter((fee) => fee.dueAmount <= 0);

  return paidFees;
}

export async function getStudentFeeHistoryService(
  studentId: string,
  user: AuthUser
) {
  await ensureStudentExists(studentId, user);

  const fees = await prisma.fee.findMany({
    where: {
      studentId,
      ...getBranchFilter(user)
    },
    include: {
      payments: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return fees;
}

export async function getClassFeeReportService(
  className: string,
  user: AuthUser
) {
  const fees = await prisma.fee.findMany({
    where: {
      student: {
        className,
        ...getBranchFilter(user)
      }
    },
    include: {
      student: true,
      payments: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return fees;
}

export async function getPendingFeesReportService(
  user: AuthUser
) {
  const fees = await prisma.fee.findMany({
    where: getBranchFilter(user),
    include: {
      payments: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  const pendingFees = fees
    .map((fee) => {
      const paidAmount = fee.payments.reduce(
        (total, payment) =>
          total + Number(payment.amount),
        0
      );

      const totalAmount = Number(fee.amount);
      const dueAmount = totalAmount - paidAmount;

      return {
        feeId: fee.id,
        studentId: fee.studentId,
        totalAmount,
        paidAmount,
        dueAmount
      };
    })
    .filter((fee) => fee.dueAmount > 0);

  return pendingFees;
}

export async function getFeeExportService(
  user: AuthUser
) {
  const fees = await prisma.fee.findMany({
    where: getBranchFilter(user),
    include: {
      payments: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  const rows = fees.map((fee) => {
    const paidAmount = fee.payments.reduce(
      (total, payment) =>
        total + Number(payment.amount),
      0
    );

    const totalAmount = Number(fee.amount);
    const dueAmount = totalAmount - paidAmount;

    return {
      feeId: fee.id,
      studentId: fee.studentId,
      categoryId: fee.categoryId,
      academicYearId: fee.academicYearId,
      branchId: fee.branchId,
      totalAmount,
      paidAmount,
      dueAmount,
      status: fee.status
    };
  });

  const headers = [
    "Fee ID",
    "Student ID",
    "Category ID",
    "Academic Year ID",
    "Branch ID",
    "Total Amount",
    "Paid Amount",
    "Due Amount",
    "Status"
  ];

  const csvRows = rows.map((row) =>
    [
      row.feeId,
      row.studentId,
      row.categoryId,
      row.academicYearId,
      row.branchId,
      row.totalAmount,
      row.paidAmount,
      row.dueAmount,
      row.status
    ]
      .map(escapeCsvValue)
      .join(",")
  );

  return [
    headers.join(","),
    ...csvRows
  ].join("\n");
}