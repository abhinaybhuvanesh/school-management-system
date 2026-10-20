
import { z } from "zod";

export const createTransportVehicleSchema = z.object({
  branchId: z.string().uuid("Invalid branch ID"),
  registrationNumber: z
    .string()
    .trim()
    .min(1, "Registration number is required"),
  vehicleType: z
    .string()
    .trim()
    .min(1, "Vehicle type is required"),
  seatingCapacity: z
    .number()
    .int("Seating capacity must be a whole number")
    .positive("Seating capacity must be greater than zero"),
});

export const updateTransportVehicleSchema = z
  .object({
    registrationNumber: z.string().trim().min(1).optional(),
    vehicleType: z.string().trim().min(1).optional(),
    seatingCapacity: z.number().int().positive().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );

export const updateTransportVehicleStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});


// ROUTES

export const createTransportRouteSchema = z.object({
  branchId: z.string().uuid("Invalid branch ID"),
  routeName: z.string().trim().min(1, "Route name is required"),
  routeCode: z.string().trim().min(1, "Route code is required"),
  startingPoint: z.string().trim().min(1, "Starting point is required"),
  destination: z.string().trim().min(1, "Destination is required"),
});

export const updateTransportRouteSchema = z.object({
  routeName: z.string().trim().min(1).optional(),
  routeCode: z.string().trim().min(1).optional(),
  startingPoint: z.string().trim().min(1).optional(),
  destination: z.string().trim().min(1).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);

export const updateTransportRouteStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

// ROUTE STOPS

export const createTransportStopSchema = z.object({
  stopName: z.string().trim().min(1, "Stop name is required"),
  stopOrder: z.number().int().positive(
    "Stop order must be a positive integer"
  ),
});

export const updateTransportStopSchema = z.object({
  stopName: z.string().trim().min(1).optional(),
  stopOrder: z.number().int().positive().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);

// DRIVERS

export const createTransportDriverSchema = z.object({
  branchId: z.string().uuid("Invalid branch ID"),
  fullName: z.string().trim().min(1, "Driver name is required"),
  phone: z.string().trim().min(1, "Phone number is required"),
  drivingLicenceNumber: z.string().trim().min(
    1,
    "Driving licence number is required"
  ),
  licenceExpiry: z.coerce.date(),
});

export const updateTransportDriverSchema = z.object({
  fullName: z.string().trim().min(1).optional(),
  phone: z.string().trim().min(1).optional(),
  drivingLicenceNumber: z.string().trim().min(1).optional(),
  licenceExpiry: z.coerce.date().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);

export const updateTransportDriverStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
