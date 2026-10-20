import "express";

declare global {
  namespace Express {
    interface User {
      userId: string;
      role: string;
      branchId: string | null;
      organizationId: string | null;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};