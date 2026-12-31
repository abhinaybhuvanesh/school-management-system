import { prisma } from "../../config/prisma.js";
import { Prisma } from "@prisma/client";

type AcademicYearUser = {
  userId: string;
  role: string;
  organizationId: string | null;
  branchId: string | null;
};

type AcademicYearFilters = {
  page: number;
  limit: number;
  organizationId?: string;
};

type CreateAcademicYearData = {
  name: string;
  startDate: Date;
  endDate: Date;
  organizationId?: string;
};

type UpdateAcademicYearData = {
  name?: string;
  startDate?: Date;
  endDate?: Date;
};

export class AcademicYearServiceError extends Error {
  constructor(
    public readonly statusCode: 400 | 403 | 404 | 409,
    message: string
  ) {
    super(message);
    this.name = "AcademicYearServiceError";
  }
}

function ensureCanManage(user: AcademicYearUser) {
  if (
    user.role !== "COLLEGE_ADMIN" &&
    user.role !== "SUPER_ADMIN"
  ) {
    throw new AcademicYearServiceError(
      403,
      "You are not authorized to manage academic years"
    );
  }
}

async function resolveOrganizationId(
  user: AcademicYearUser,
  requestedOrganizationId?: string
): Promise<string> {
  if (user.role === "SUPER_ADMIN") {
    if (!requestedOrganizationId) {
      throw new AcademicYearServiceError(
        400,
        "Super Admin must specify an organizationId"
      );
    }

    await ensureOrganizationExists(requestedOrganizationId);
    return requestedOrganizationId;
  }

  if (
    user.role !== "COLLEGE_ADMIN" &&
    user.role !== "BRANCH_ADMIN"
  ) {
    throw new AcademicYearServiceError(
      403,
      "You are not authorized to access academic years"
    );
  }

  if (!user.organizationId) {
    throw new AcademicYearServiceError(
      403,
      "Your account is not assigned to an organization"
    );
  }

  if (
    requestedOrganizationId &&
    requestedOrganizationId !== user.organizationId
  ) {
    throw new AcademicYearServiceError(
      403,
      "You can access academic years only within your own organization"
    );
  }

  await ensureOrganizationExists(user.organizationId);
  return user.organizationId;
}

async function ensureOrganizationExists(organizationId: string) {
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { id: true },
  });

  if (!organization) {
    throw new AcademicYearServiceError(
      400,
      "organizationId does not reference an existing organization"
    );
  }
}

async function findOverlapWarnings(
  organizationId: string,
  startDate: Date,
  endDate: Date,
  excludeId?: string
) {
  const overlappingYears = await prisma.academicYear.findMany({
    where: {
      organizationId,
      id: excludeId ? { not: excludeId } : undefined,
      startDate: { lte: endDate },
      endDate: { gte: startDate },
    },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
    },
  });

  return overlappingYears.map((year) => ({
    type: "ACADEMIC_YEAR_OVERLAP",
    message: `The selected dates overlap with academic year ${year.name}`,
    academicYearId: year.id,
    academicYearName: year.name,
  }));
}

export async function createAcademicYearService(
  data: CreateAcademicYearData,
  user: AcademicYearUser
) {
  ensureCanManage(user);

  if (data.endDate <= data.startDate) {
    throw new AcademicYearServiceError(
      400,
      "End date must be later than start date"
    );
  }

  const organizationId = await resolveOrganizationId(
    user,
    data.organizationId
  );

  const warnings = await findOverlapWarnings(
    organizationId,
    data.startDate,
    data.endDate
  );

  try {
    const academicYear = await prisma.academicYear.create({
      data: {
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
        organizationId,
      },
    });

    return { academicYear, warnings };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AcademicYearServiceError(
        409,
        "An academic year with this name already exists in this organization"
      );
    }

    throw error;
  }
}

export async function getAcademicYearsService(
  filters: AcademicYearFilters,
  user: AcademicYearUser
) {
  const organizationId = await resolveOrganizationId(
    user,
    filters.organizationId
  );

  const where: Prisma.AcademicYearWhereInput = {
    organizationId,
  };

  const skip = (filters.page - 1) * filters.limit;

  const [academicYears, total] = await Promise.all([
    prisma.academicYear.findMany({
      where,
      skip,
      take: filters.limit,
      orderBy: {
        startDate: "desc",
      },
    }),
    prisma.academicYear.count({ where }),
  ]);

  const totalPages = Math.ceil(total / filters.limit);

  return {
    data: academicYears,
    meta: {
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages,
      hasNextPage: filters.page < totalPages,
    },
  };
}

export async function getAcademicYearByIdService(
  id: string,
  user: AcademicYearUser,
  requestedOrganizationId?: string
) {
  const organizationId = await resolveOrganizationId(
    user,
    requestedOrganizationId
  );

  const academicYear = await prisma.academicYear.findFirst({
    where: {
      id,
      organizationId,
    },
  });

  if (!academicYear) {
    throw new AcademicYearServiceError(
      404,
      "Academic year not found"
    );
  }

  return academicYear;
}

export async function updateAcademicYearService(
  id: string,
  data: UpdateAcademicYearData,
  user: AcademicYearUser,
  requestedOrganizationId?: string
) {
  ensureCanManage(user);

  const organizationId = await resolveOrganizationId(
    user,
    requestedOrganizationId
  );

  const existingYear = await prisma.academicYear.findFirst({
    where: {
      id,
      organizationId,
    },
  });

  if (!existingYear) {
    throw new AcademicYearServiceError(
      404,
      "Academic year not found"
    );
  }

  const startDate = data.startDate ?? existingYear.startDate;
  const endDate = data.endDate ?? existingYear.endDate;

  if (endDate <= startDate) {
    throw new AcademicYearServiceError(
      400,
      "End date must be later than start date"
    );
  }

  const warnings = await findOverlapWarnings(
    organizationId,
    startDate,
    endDate,
    id
  );

  try {
    const academicYear = await prisma.$transaction(async (tx) => {
      const updateResult = await tx.academicYear.updateMany({
        where: {
          id,
          organizationId,
        },
        data,
      });

      if (updateResult.count === 0) {
        throw new AcademicYearServiceError(
          404,
          "Academic year not found"
        );
      }

      const updatedYear = await tx.academicYear.findFirst({
        where: {
          id,
          organizationId,
        },
      });

      if (!updatedYear) {
        throw new AcademicYearServiceError(
          404,
          "Academic year not found"
        );
      }

      return updatedYear;
    });

    return {
      academicYear,
      warnings,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AcademicYearServiceError(
        409,
        "An academic year with this name already exists in this organization"
      );
    }

    throw error;
  }
}

export async function updateAcademicYearActivationService(
  id: string,
  isActive: boolean,
  user: AcademicYearUser,
  requestedOrganizationId?: string
) {
  ensureCanManage(user);

  const organizationId = await resolveOrganizationId(
    user,
    requestedOrganizationId
  );

  const academicYear = await prisma.$transaction(async (tx) => {
    const updateResult = await tx.academicYear.updateMany({
      where: {
        id,
        organizationId,
      },
      data: {
        isActive,
      },
    });

    if (updateResult.count === 0) {
      throw new AcademicYearServiceError(
        404,
        "Academic year not found"
      );
    }

    const updatedYear = await tx.academicYear.findFirst({
      where: {
        id,
        organizationId,
      },
    });

    if (!updatedYear) {
      throw new AcademicYearServiceError(
        404,
        "Academic year not found"
      );
    }

    return updatedYear;
  });

  return academicYear;
}
