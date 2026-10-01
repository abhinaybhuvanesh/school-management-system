import { z } from "zod";

const guardianSchema = z.object({
  name: z.string().min(1),
  relationship: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email().optional()
}).strict();

export const createStudentSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().optional(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.string().optional(),
  admissionDate: z.coerce.date().optional(),
  className: z.string().min(1),
  section: z.string().min(1),
  status: z.string().default("ACTIVE"),
  branchId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  guardians: z.array(guardianSchema).optional()
}).strict();

export const updateStudentSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().optional(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.string().optional(),
  admissionDate: z.coerce.date().optional(),
  className: z.string().min(1).optional(),
  section: z.string().min(1).optional(),
  status: z.string().optional(),
  branchId: z.string().uuid().optional(),
  academicYearId: z.string().uuid().optional(),
  guardians: z.array(guardianSchema).optional()
}).strict().refine((data) => Object.keys(data).length > 0, {
  message: "At least one editable field is required"
});

export const studentIdSchema = z.string().uuid();

export const studentListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  branchId: z.string().uuid().optional(),
  academicYearId: z.string().uuid().optional(),
  className: z.string().optional(),
  section: z.string().optional(),
  status: z.string().optional()
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
export type StudentListQuery = z.infer<typeof studentListQuerySchema>;