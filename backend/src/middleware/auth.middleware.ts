
import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: string;
    branchId: string | null;
    organizationId: string | null;
  };
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : undefined;

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Authentication required"
    });
    return;
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({
      success: false,
      message: "Authentication service is not configured"
    });
    return;
  }

  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"]
    });

    if (
      typeof payload === "string" ||
      typeof payload.userId !== "string" ||
      typeof payload.role !== "string"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
      return;
    }

    const branchId =
      typeof payload.branchId === "string" ? payload.branchId : null;
    const organizationId =
      typeof payload.organizationId === "string" ? payload.organizationId : null;

    req.user = {
      userId: payload.userId,
      role: payload.role,
      branchId,
      organizationId
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });
  }
}
