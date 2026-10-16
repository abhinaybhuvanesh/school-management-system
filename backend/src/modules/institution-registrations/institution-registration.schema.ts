
import { z } from "zod";

export const createInstitutionRegistrationSchema = z.object({
  institutionName: z.string().trim().min(2).max(150),
  institutionType: z.enum(["SCHOOL", "COLLEGE", "UNIVERSITY", "OTHER"]),
  contactPerson: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().min(10).max(20).regex(/^[0-9+\s()-]+$/),
  address: z.string().trim().min(5).max(500),
});

export type CreateInstitutionRegistrationInput = z.infer<
  typeof createInstitutionRegistrationSchema
>;
