import jwt from "jsonwebtoken";

export function generateToken(userId: string, role: string, organizationId: string | null = null, branchId: string | null = null) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    { userId, role, organizationId, branchId },
    secret,
    { expiresIn: "15m" }
  );
}