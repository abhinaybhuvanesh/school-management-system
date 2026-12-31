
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


export async function listInstitutionRegistrationsController(req: Request, res: Response): Promise<void> {
  try {
    const status = String(req.query.status ?? "ALL").toUpperCase();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const where = status === "ALL" ? {} : { status };
    const [data, total] = await Promise.all([
      prisma.institutionRegistration.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
      prisma.institutionRegistration.count({ where }),
    ]);
    res.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Unable to load institution requests." });
  }
}

export async function approveInstitutionRegistrationController(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const existing = await prisma.institutionRegistration.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, message: "Institution request not found." }); return; }
    const data = await prisma.institutionRegistration.update({ where: { id }, data: { status: "APPROVED", reviewedAt: new Date(), rejectionReason: null } });
    res.json({ success: true, message: "Institution approved successfully.", data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Unable to approve institution request." });
  }
}

export async function rejectInstitutionRegistrationController(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const rejectionReason = String(req.body?.rejectionReason ?? "").trim();
    if (rejectionReason.length < 5 || rejectionReason.length > 1000) {
      res.status(400).json({ success: false, message: "Rejection reason must be between 5 and 1000 characters." });
      return;
    }
    const existing = await prisma.institutionRegistration.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ success: false, message: "Institution request not found." }); return; }
    const data = await prisma.institutionRegistration.update({ where: { id }, data: { status: "REJECTED", rejectionReason, reviewedAt: new Date() } });
    res.json({ success: true, message: "Institution registration rejected successfully.", data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Unable to reject institution request." });
  }
}
