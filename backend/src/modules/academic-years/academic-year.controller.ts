
import { Request, Response } from "express";
import { ZodError } from "zod";

import {
  createAcademicYearSchema,
  updateAcademicYearSchema,
  academicYearActivationSchema,
  academicYearIdSchema,
  academicYearOrganizationIdSchema,
  academicYearListQuerySchema,
} from "./academic-year.schema.js";

import {
  createAcademicYearService,
  getAcademicYearsService,
  getAcademicYearByIdService,
  updateAcademicYearService,
  updateAcademicYearActivationService,
  AcademicYearServiceError,
} from "./academic-year.service.js";

function handleError(
  error: unknown,
  res: Response,
  fallbackMessage: string
) {
  if (error instanceof AcademicYearServiceError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message:
      error instanceof Error
        ? error.message
        : fallbackMessage,
  });
}

export async function createAcademicYearController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const data = createAcademicYearSchema.parse(req.body);

    const result = await createAcademicYearService(
      data,
      req.user
    );

    return res.status(201).json({
      success: true,
      data: result.academicYear,
      warnings: result.warnings,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic year data",
        errors: error.issues,
      });
    }

    return handleError(
      error,
      res,
      "Failed to create academic year"
    );
  }
}

export async function getAcademicYearsController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const filters = academicYearListQuerySchema.parse(
      req.query
    );

    const result = await getAcademicYearsService(
      filters,
      req.user
    );

    return res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: error.issues,
      });
    }

    return handleError(
      error,
      res,
      "Failed to fetch academic years"
    );
  }
}

export async function getAcademicYearByIdController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const id = academicYearIdSchema.parse(
      String(req.params.id)
    );

    const organizationId =
      req.query.organizationId === undefined
        ? undefined
        : academicYearOrganizationIdSchema.parse(
            req.query.organizationId
          );

    const academicYear = await getAcademicYearByIdService(
      id,
      req.user,
      organizationId
    );

    return res.status(200).json({
      success: true,
      data: academicYear,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic year ID or organizationId",
        errors: error.issues,
      });
    }

    return handleError(
      error,
      res,
      "Failed to fetch academic year"
    );
  }
}

export async function updateAcademicYearController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const id = academicYearIdSchema.parse(
      String(req.params.id)
    );

    const data = updateAcademicYearSchema.parse(req.body);

    const organizationId =
      req.query.organizationId === undefined
        ? undefined
        : academicYearOrganizationIdSchema.parse(
            req.query.organizationId
          );

    const result = await updateAcademicYearService(
      id,
      data,
      req.user,
      organizationId
    );

    return res.status(200).json({
      success: true,
      data: result.academicYear,
      warnings: result.warnings,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic year data",
        errors: error.issues,
      });
    }

    return handleError(
      error,
      res,
      "Failed to update academic year"
    );
  }
}

export async function updateAcademicYearActivationController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const id = academicYearIdSchema.parse(
      String(req.params.id)
    );

    const { isActive } = academicYearActivationSchema.parse(
      req.body
    );

    const organizationId =
      req.query.organizationId === undefined
        ? undefined
        : academicYearOrganizationIdSchema.parse(
            req.query.organizationId
          );

    const academicYear =
      await updateAcademicYearActivationService(
        id,
        isActive,
        req.user,
        organizationId
      );

    return res.status(200).json({
      success: true,
      data: academicYear,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid activation data",
        errors: error.issues,
      });
    }

    return handleError(
      error,
      res,
      "Failed to update academic year activation"
    );
  }
}
