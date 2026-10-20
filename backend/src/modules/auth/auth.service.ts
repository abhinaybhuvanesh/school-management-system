import argon2 from "argon2";
import { generateToken } from "../../utils/jwt.js";
import { prisma } from "../../config/prisma.js";

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const passwordValid = await argon2.verify(user.password, password);

  if (!passwordValid) {
    throw new Error("Invalid email or password");
  }

  const token = generateToken(user.id, user.role, user.organizationId, user.branchId);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role
    }
  };
}