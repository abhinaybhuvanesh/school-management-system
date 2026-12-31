
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const jwtPayloadSchema = z.object({
  userId: z.string().uuid(),
  role: z.string().min(1)
});
