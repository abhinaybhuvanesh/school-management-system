
    import { Request, Response } from "express";
    import { z, ZodError } from "zod";
    import {
    createTransportVehicleSchema,
    updateTransportVehicleSchema,
    updateTransportVehicleStatusSchema,
    createTransportStopSchema,
    updateTransportStopSchema,
    createTransportDriverSchema,
    updateTransportDriverSchema,
    updateTransportDriverStatusSchema
    } from "./transport.schema.js";
    import {
    createTransportVehicleService,
    getTransportVehiclesService,
    updateTransportVehicleService,
    updateTransportVehicleStatusService,
    TransportServiceError,
    createTransportStopService,
    getTransportStopsService,
    updateTransportStopService,
    deleteTransportStopService,
    createTransportDriverService,
    getTransportDriversService,
    updateTransportDriverService,
    updateTransportDriverStatusService,
    getVehicleRouteAssignmentsService,
    createVehicleRouteAssignmentService,
    endVehicleRouteAssignmentService,
    getDriverVehicleAssignmentsService,
    createDriverVehicleAssignmentService,
    endDriverVehicleAssignmentService,
    getStudentTransportAssignmentsService,
    createStudentTransportAssignmentService,
    updateStudentTransportAssignmentService,
    endStudentTransportAssignmentService,
    getTransportDashboardService
    } from "./transport.service.js";
    import {
    createTransportRouteSchema,
    updateTransportRouteSchema,
    updateTransportRouteStatusSchema
    } from "./transport.schema.js";

    import {
    createTransportRouteService,
    getTransportRoutesService,
    updateTransportRouteService,
    updateTransportRouteStatusService
    } from "./transport.service.js";
    function handleError(
    error: unknown,
    res: Response,
    fallbackMessage: string
    ) {
    if (error instanceof TransportServiceError) {
        return res.status(error.statusCode).json({
        success: false,
        message: error.message
        });
    }

    if (error instanceof ZodError) {
        return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message
        }))
        });
    }

    console.error(fallbackMessage, error);

    return res.status(500).json({
        success: false,
        message: fallbackMessage
    });
    }

    export async function getTransportVehiclesController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const vehicles = await getTransportVehiclesService(req.user);

        return res.status(200).json({
        success: true,
        data: vehicles
        });
    } catch (error) {
        return handleError(error, res, "Failed to fetch transport vehicles");
    }
    }

    export async function createTransportVehicleController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = createTransportVehicleSchema.parse(req.body);
        const vehicle = await createTransportVehicleService(data, req.user);

        return res.status(201).json({
        success: true,
        data: vehicle
        });
    } catch (error) {
        return handleError(error, res, "Failed to create transport vehicle");
    }
    }

    export async function updateTransportVehicleController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = updateTransportVehicleSchema.parse(req.body);
        const vehicle = await updateTransportVehicleService(
        String(req.params.id),
        data,
        req.user
        );

        return res.status(200).json({
        success: true,
        data: vehicle
        });
    } catch (error) {
        return handleError(error, res, "Failed to update transport vehicle");
    }
    }

    export async function updateTransportVehicleStatusController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const { status } = updateTransportVehicleStatusSchema.parse(req.body);

        const vehicle = await updateTransportVehicleStatusService(
        String(req.params.id),
        status,
        req.user
        );

        return res.status(200).json({
        success: true,
        data: vehicle
        });
    } catch (error) {
        return handleError(error, res, "Failed to update vehicle status");
    }
    }

    export async function getTransportRoutesController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const routes = await getTransportRoutesService(req.user);

        return res.status(200).json({
        success: true,
        data: routes
        });
    } catch (error) {
        return handleError(error, res, "Failed to fetch transport routes");
    }
    }

    export async function createTransportRouteController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = createTransportRouteSchema.parse(req.body);
        const route = await createTransportRouteService(data, req.user);

        return res.status(201).json({
        success: true,
        data: route
        });
    } catch (error) {
        return handleError(error, res, "Failed to create transport route");
    }
    }

    export async function updateTransportRouteController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = updateTransportRouteSchema.parse(req.body);
        const route = await updateTransportRouteService(
        String(req.params.id),
        data,
        req.user
        );

        return res.status(200).json({
        success: true,
        data: route
        });
    } catch (error) {
        return handleError(error, res, "Failed to update transport route");
    }
    }

    export async function updateTransportRouteStatusController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const { status } = updateTransportRouteStatusSchema.parse(req.body);

        const route = await updateTransportRouteStatusService(
        String(req.params.id),
        status,
        req.user
        );

        return res.status(200).json({
        success: true,
        data: route
        });
    } catch (error) {
        return handleError(error, res, "Failed to update route status");
    }
    }

    export async function getTransportStopsController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const stops = await getTransportStopsService(
        String(req.params.id),
        req.user
        );

        return res.status(200).json({ success: true, data: stops });
    } catch (error) {
        return handleError(error, res, "Failed to fetch route stops");
    }
    }

    export async function createTransportStopController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = createTransportStopSchema.parse(req.body);

        const stop = await createTransportStopService(
        String(req.params.id),
        data,
        req.user
        );

        return res.status(201).json({ success: true, data: stop });
    } catch (error) {
        return handleError(error, res, "Failed to create route stop");
    }
    }

    export async function updateTransportStopController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = updateTransportStopSchema.parse(req.body);

        const stop = await updateTransportStopService(
        String(req.params.id),
        data,
        req.user
        );

        return res.status(200).json({ success: true, data: stop });
    } catch (error) {
        return handleError(error, res, "Failed to update route stop");
    }
    }

    export async function deleteTransportStopController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        await deleteTransportStopService(
        String(req.params.id),
        req.user
        );

        return res.status(200).json({
        success: true,
        message: "Route stop deleted successfully"
        });
    } catch (error) {
        return handleError(error, res, "Failed to delete route stop");
    }
    }


    export async function getTransportDriversController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const drivers = await getTransportDriversService(req.user);

        return res.status(200).json({
        success: true,
        data: drivers
        });
    } catch (error) {
        return handleError(error, res, "Failed to fetch transport drivers");
    }
    }

    export async function createTransportDriverController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = createTransportDriverSchema.parse(req.body);
        const driver = await createTransportDriverService(data, req.user);

        return res.status(201).json({
        success: true,
        message: "Driver created successfully",
        data: driver
        });
    } catch (error) {
        return handleError(error, res, "Failed to create transport driver");
    }
    }

    export async function updateTransportDriverController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = updateTransportDriverSchema.parse(req.body);

        const driver = await updateTransportDriverService(
        String(req.params.id),
        data,
        req.user
        );

        return res.status(200).json({
        success: true,
        message: "Driver updated successfully",
        data: driver
        });
    } catch (error) {
        return handleError(error, res, "Failed to update transport driver");
    }
    }

    export async function updateTransportDriverStatusController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = updateTransportDriverStatusSchema.parse(req.body);

        const driver = await updateTransportDriverStatusService(
        String(req.params.id),
        data.status,
        req.user
        );

        return res.status(200).json({
        success: true,
        message: "Driver status updated successfully",
        data: driver
        });
    } catch (error) {
        return handleError(
        error,
        res,
        "Failed to update transport driver status"
        );
    }
    }

    const createVehicleRouteAssignmentSchema = z.object({
    vehicleId: z.string().min(1),
    routeId: z.string().min(1),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().optional()
    });

    const endVehicleRouteAssignmentSchema = z.object({
    endDate: z.coerce.date()
    });

    export async function getVehicleRouteAssignmentsController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const assignments =
        await getVehicleRouteAssignmentsService(req.user);

        return res.status(200).json({
        success: true,
        data: assignments
        });
    } catch (error) {
        return handleError(
        error,
        res,
        "Failed to fetch vehicle route assignments"
        );
    }
    }

    export async function createVehicleRouteAssignmentController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = createVehicleRouteAssignmentSchema.parse(req.body);

        const assignment = await createVehicleRouteAssignmentService(
        data,
        req.user
        );

        return res.status(201).json({
        success: true,
        message: "Vehicle assigned to route successfully",
        data: assignment
        });
    } catch (error) {
        return handleError(
        error,
        res,
        "Failed to assign vehicle to route"
        );
    }
    }

    export async function endVehicleRouteAssignmentController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const { endDate } = endVehicleRouteAssignmentSchema.parse(
        req.body
        );

        const assignment = await endVehicleRouteAssignmentService(
        String(req.params.id),
        endDate,
        req.user
        );

        return res.status(200).json({
        success: true,
        message: "Vehicle route assignment ended successfully",
        data: assignment
        });
    } catch (error) {
        return handleError(
        error,
        res,
        "Failed to end vehicle route assignment"
        );
    }
    }

    const createDriverVehicleAssignmentSchema = z.object({
    driverId: z.string().min(1),
    vehicleId: z.string().min(1),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().optional()
    });

    const endDriverVehicleAssignmentSchema = z.object({
    endDate: z.coerce.date()
    });

    export async function getDriverVehicleAssignmentsController(
    req: Request,
    res: Response
    ) {
    try {
        const assignments = await getDriverVehicleAssignmentsService(req.user!);

        return res.status(200).json({
        success: true,
        data: assignments
        });
    } catch (error) {
        return handleError(error, res, "Failed to fetch driver assignments");
    }
    }

    export async function createDriverVehicleAssignmentController(
    req: Request,
    res: Response
    ) {
    try {
        const data = createDriverVehicleAssignmentSchema.parse(req.body);

        const assignment = await createDriverVehicleAssignmentService(
        data,
        req.user!
        );

        return res.status(201).json({
        success: true,
        data: assignment
        });
    } catch (error) {
        return handleError(error, res, "Failed to create driver assignment");
    }
    }

    export async function endDriverVehicleAssignmentController(
    req: Request,
    res: Response
    ) {
    try {
        const { endDate } = endDriverVehicleAssignmentSchema.parse(req.body);

        const assignment = await endDriverVehicleAssignmentService(
        String(req.params.id),
        endDate,
        req.user!
        );

        return res.status(200).json({
        success: true,
        data: assignment
        });
    } catch (error) {
        return handleError(error, res, "Failed to end driver assignment");
    }
    }

    const createStudentTransportAssignmentSchema = z.object({
    studentId: z.string().min(1),
    routeId: z.string().min(1),
    pickupStopId: z.string().min(1),
    dropoffStopId: z.string().min(1),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().optional()
    });

    const updateStudentTransportAssignmentSchema =
    createStudentTransportAssignmentSchema.partial();

    const endStudentTransportAssignmentSchema = z.object({
    endDate: z.coerce.date()
    });

    export async function getStudentTransportAssignmentsController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const assignments =
        await getStudentTransportAssignmentsService(req.user);

        return res.status(200).json({
        success: true,
        data: assignments
        });
    } catch (error) {
        return handleError(
        error,
        res,
        "Failed to fetch student transport assignments"
        );
    }
    }

    export async function createStudentTransportAssignmentController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = createStudentTransportAssignmentSchema.parse(req.body);

        const assignment =
        await createStudentTransportAssignmentService(data, req.user);

        return res.status(201).json({
        success: true,
        message: "Student transport assignment created successfully",
        data: assignment
        });
    } catch (error) {
        return handleError(
        error,
        res,
        "Failed to create student transport assignment"
        );
    }
    }

    export async function updateStudentTransportAssignmentController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const data = updateStudentTransportAssignmentSchema.parse(req.body);

        const assignment =
        await updateStudentTransportAssignmentService(
            String(req.params.id),
            data,
            req.user
        );

        return res.status(200).json({
        success: true,
        message: "Student transport assignment updated successfully",
        data: assignment
        });
    } catch (error) {
        return handleError(
        error,
        res,
        "Failed to update student transport assignment"
        );
    }
    }

    export async function endStudentTransportAssignmentController(
    req: Request,
    res: Response
    ) {
    try {
        if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
        }

        const { endDate } = endStudentTransportAssignmentSchema.parse(
        req.body
        );

        const assignment =
        await endStudentTransportAssignmentService(
            String(req.params.id),
            endDate,
            req.user
        );

        return res.status(200).json({
        success: true,
        message: "Student transport assignment ended successfully",
        data: assignment
        });
    } catch (error) {
        return handleError(
        error,
        res,
        "Failed to end student transport assignment"
        );
    }
    }


export async function getTransportDashboardController(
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

    const dashboard = await getTransportDashboardService(req.user);

    return res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    return handleError(
      error,
      res,
      "Failed to fetch transport dashboard"
    );
  }
}
