
import type { Request, Response } from "express";
import { prisma } from "../../config/prisma.js";

export async function listOrganizationsController(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const organizations = await prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { branches: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: organizations,
    });
  } catch (error) {
    console.error("Unable to list organizations:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load organizations.",
    });
  }
}
