

import { z } from "zod";

export const createAcademicYearSchema = z.object({
  name: z.string().trim().min(1, "Academic year name is required"),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  organizationId: z.string().uuid().optional(),
}).strict().refine((data) => data.endDate > data.startDate, {
  message: "End date must be after start date",
  path: ["endDate"],
});

export const updateAcademicYearSchema = z.object({
  name: z.string().trim().min(1, "Academic year name is required").optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
}).strict().refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
}).refine(
  (data) =>
    data.startDate === undefined ||
    data.endDate === undefined ||
    data.endDate > data.startDate,
  {
    message: "End date must be after start date",
    path: ["endDate"],
  }
);

export const academicYearActivationSchema = z.object({
  isActive: z.boolean(),
}).strict();

export const academicYearIdSchema = z.string().uuid();

export const academicYearOrganizationIdSchema = z.string().uuid();

export const academicYearListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  organizationId: z.string().uuid().optional(),
});
