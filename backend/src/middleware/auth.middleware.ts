
import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.js";
import { jwtPayloadSchema } from "../modules/auth/auth.schema.js";
import { prisma } from "../config/prisma.js";

export async function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authentication required"
    });
    return;
  }

  const token = authorization.slice(7);

  try {
    const decoded = verifyToken(token);
    const payload = jwtPayloadSchema.safeParse(decoded);

    if (!payload.success) {
      res.status(401).json({
        success: false,
        message: "Invalid token payload"
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.data.userId },
      select: {
        id: true,
        role: true,
        organizationId: true,
        branchId: true
      }
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: "User not found"
      });
      return;
    }

    req.user = {
      userId: user.id,
      role: user.role,
      organizationId: user.organizationId,
      branchId: user.branchId
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });
  }
}
