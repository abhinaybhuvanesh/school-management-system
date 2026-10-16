import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import type { CreateStudentInput, StudentListQuery, UpdateStudentInput } from "./student.schema.js";

const studentRelations = {
  branch: true,
  academicYear: true,
  guardians: true
} satisfies Prisma.StudentInclude;

export class StudentServiceError extends Error {
  constructor(
    public readonly statusCode: 400 | 404,
    message: string
  ) {
    super(message);
    this.name = "StudentServiceError";
  }
}

async function ensureReferencesExist(
  transaction: Prisma.TransactionClient,
  branchId?: string,
  academicYearId?: string
) {
  if (branchId && !(await transaction.branch.findUnique({ where: { id: branchId }, select: { id: true } }))) {
    throw new StudentServiceError(400, "branchId does not reference an existing branch");
  }

  if (academicYearId && !(await transaction.academicYear.findUnique({ where: { id: academicYearId }, select: { id: true } }))) {
    throw new StudentServiceError(400, "academicYearId does not reference an existing academic year");
  }
}

async function generateAdmissionNumber(transaction: Prisma.TransactionClient) {
  const year = new Date().getFullYear();
  const pattern = `^ADM-${year}-([0-9]+)$`;

  // Serialize generators across app instances until this student is inserted.
  await transaction.$executeRaw`SELECT pg_advisory_xact_lock(20261001, 1)`;

  const rows = await transaction.$queryRaw<Array<{ maxSequence: bigint | null }>>`
    SELECT MAX(SUBSTRING("admissionNumber" FROM ${pattern})::BIGINT) AS "maxSequence"
    FROM "Student"
    WHERE "admissionNumber" ~ ${pattern}
  `;
  const nextSequence = (rows[0]?.maxSequence ?? 0n) + 1n;

  return `ADM-${year}-${nextSequence.toString().padStart(4, "0")}`;
}

export async function createStudent(input: CreateStudentInput) {
  return prisma.$transaction(async (transaction) => {
    await ensureReferencesExist(transaction, input.branchId, input.academicYearId);
    const admissionNumber = await generateAdmissionNumber(transaction);
    const { guardians, ...studentData } = input;

    return transaction.student.create({
      data: {
        ...studentData,
        admissionNumber,
        guardians: guardians ? { create: guardians } : undefined
      },
      include: studentRelations
    });
  });
}

export async function getStudent(id: string) {
  const student = await prisma.student.findUnique({
    where: { id },
    include: studentRelations
  });

  if (!student) {
    throw new StudentServiceError(404, "Student not found");
  }

  return student;
}

export async function listStudents(query: StudentListQuery) {
  const { page, limit, search, branchId, academicYearId, className, section, status } = query;
  const where: Prisma.StudentWhereInput = {
    ...(branchId ? { branchId } : {}),
    ...(academicYearId ? { academicYearId } : {}),
    ...(className ? { className } : {}),
    ...(section ? { section } : {}),
    ...(status ? { status } : {}),
    ...(search ? {
      OR: [
        { admissionNumber: { contains: search, mode: "insensitive" } },
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } }
      ]
    } : {})
  };
  const skip = (page - 1) * limit;

  const [students, total] = await Promise.all([
    prisma.student.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      include: studentRelations
    }),
    prisma.student.count({ where })
  ]);

  return {
    students,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function updateStudent(id: string, input: UpdateStudentInput) {
  return prisma.$transaction(async (transaction) => {
    const existing = await transaction.student.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!existing) {
      throw new StudentServiceError(404, "Student not found");
    }

    await ensureReferencesExist(transaction, input.branchId, input.academicYearId);

    const { branchId, academicYearId, guardians, ...studentFields } = input;

    return transaction.student.update({
      where: { id },
      data: {
        ...studentFields,
        ...(branchId ? { branch: { connect: { id: branchId } } } : {}),
        ...(academicYearId ? { academicYear: { connect: { id: academicYearId } } } : {}),
        ...(guardians !== undefined ? {
          guardians: {
            deleteMany: {},
            create: guardians
          }
        } : {})
      },
      include: studentRelations
    });
  });
}

export async function deactivateStudent(id: string) {
  try {
    return await prisma.student.update({
      where: { id },
      data: { status: "INACTIVE" },
      include: studentRelations
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new StudentServiceError(404, "Student not found");
    }
    throw error;
  }
}

