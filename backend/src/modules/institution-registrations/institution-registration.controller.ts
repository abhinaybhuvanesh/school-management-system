
import type { Request, Response } from "express";
import { ZodError } from "zod";
import { prisma } from "../../config/prisma.js";
import { createInstitutionRegistrationSchema } from "./institution-registration.schema.js";

export async function createInstitutionRegistrationController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const input = createInstitutionRegistrationSchema.parse(req.body);

    const existingApplication = await prisma.institutionRegistration.findFirst({
      where: {
        email: input.email,
        status: "PENDING",
      },
      select: { id: true },
    });

    if (existingApplication) {
      res.status(409).json({
        success: false,
        message: "A pending application already exists for this email.",
      });
      return;
    }

    const registration = await prisma.institutionRegistration.create({
      data: {
        ...input,
        status: "PENDING",
      },
      select: {
        id: true,
        institutionName: true,
        status: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Institution registration submitted for review.",
      data: registration,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Please check the registration details.",
        errors: error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    console.error("Institution registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to submit registration right now.",
    });
  }
}
