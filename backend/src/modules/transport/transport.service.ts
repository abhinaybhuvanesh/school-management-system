
import { prisma } from "../../config/prisma.js";
import { Prisma } from "@prisma/client";

type TransportUser = {
  userId: string;
  role: string;
  organizationId: string | null;
  branchId: string | null;
};

export class TransportServiceError extends Error {
  constructor(
    public readonly statusCode: 400 | 403 | 404 | 409,
    message: string
  ) {
    super(message);
    this.name = "TransportServiceError";
  }
}

function ensureCanManage(user: TransportUser) {
  if (user.role === "COLLEGE_ADMIN") {
    if (!user.organizationId) {
      throw new TransportServiceError(
        403,
        "College Admin is not assigned to an organization"
      );
    }
    return;
  }

  if (user.role === "BRANCH_ADMIN") {
    if (!user.branchId) {
      throw new TransportServiceError(
        403,
        "Branch Admin is not assigned to a branch"
      );
    }
    return;
  }

  throw new TransportServiceError(
    403,
    "You are not authorized to manage transport vehicles"
  );
}

function getVehicleScope(
  user: TransportUser
): Prisma.TransportVehicleWhereInput {
  if (user.role === "SUPER_ADMIN") {
    return {};
  }

  if (user.role === "COLLEGE_ADMIN") {
    if (!user.organizationId) {
      throw new TransportServiceError(
        403,
        "College Admin is not assigned to an organization"
      );
    }

    return { organizationId: user.organizationId };
  }

  if (user.role === "BRANCH_ADMIN") {
    if (!user.branchId) {
      throw new TransportServiceError(
        403,
        "Branch Admin is not assigned to a branch"
      );
    }

    return { branchId: user.branchId };
  }

  throw new TransportServiceError(
    403,
    "You are not authorized to view transport vehicles"
  );
}

export async function getTransportVehiclesService(
  user: TransportUser
) {
  return prisma.transportVehicle.findMany({
    where: getVehicleScope(user),
    include: {
      branch: {
        select: {
          id: true,
          name: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function createTransportVehicleService(
  data: {
    branchId: string;
    registrationNumber: string;
    vehicleType: string;
    seatingCapacity: number;
  },
  user: TransportUser
) {
  ensureCanManage(user);

  const branch = await prisma.branch.findUnique({
    where: { id: data.branchId },
    select: {
      id: true,
      organizationId: true
    }
  });

  if (!branch) {
    throw new TransportServiceError(404, "Branch not found");
  }

  if (
    user.role === "COLLEGE_ADMIN" &&
    branch.organizationId !== user.organizationId
  ) {
    throw new TransportServiceError(
      403,
      "You can manage vehicles only within your organization"
    );
  }

  if (
    user.role === "BRANCH_ADMIN" &&
    branch.id !== user.branchId
  ) {
    throw new TransportServiceError(
      403,
      "You can manage vehicles only within your branch"
    );
  }

  try {
    return await prisma.transportVehicle.create({
      data: {
        organizationId: branch.organizationId,
        branchId: branch.id,
        registrationNumber: data.registrationNumber.trim().toUpperCase(),
        vehicleType: data.vehicleType.trim(),
        seatingCapacity: data.seatingCapacity
      },
      include: {
        branch: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new TransportServiceError(
        409,
        "This vehicle registration number already exists in the organization"
      );
    }

    throw error;
  }
}

export async function updateTransportVehicleService(
  id: string,
  data: {
    registrationNumber?: string;
    vehicleType?: string;
    seatingCapacity?: number;
  },
  user: TransportUser
) {
  ensureCanManage(user);

  const existing = await prisma.transportVehicle.findFirst({
    where: {
      id,
      ...getVehicleScope(user)
    }
  });

  if (!existing) {
    throw new TransportServiceError(404, "Vehicle not found");
  }

  try {
    return await prisma.transportVehicle.update({
      where: {
        id_organizationId: {
          id,
          organizationId: existing.organizationId
        }
      },
      data: {
        ...(data.registrationNumber !== undefined && {
          registrationNumber: data.registrationNumber.trim().toUpperCase()
        }),
        ...(data.vehicleType !== undefined && {
          vehicleType: data.vehicleType.trim()
        }),
        ...(data.seatingCapacity !== undefined && {
          seatingCapacity: data.seatingCapacity
        })
      },
      include: {
        branch: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new TransportServiceError(
        409,
        "This vehicle registration number already exists in the organization"
      );
    }

    throw error;
  }
}

export async function updateTransportVehicleStatusService(
  id: string,
  status: "ACTIVE" | "INACTIVE",
  user: TransportUser
) {
  ensureCanManage(user);

  const existing = await prisma.transportVehicle.findFirst({
    where: {
      id,
      ...getVehicleScope(user)
    },
    select: {
      id: true,
      organizationId: true
    }
  });

  if (!existing) {
    throw new TransportServiceError(404, "Vehicle not found");
  }

  return prisma.transportVehicle.update({
    where: {
      id_organizationId: {
        id,
        organizationId: existing.organizationId
      }
    },
    data: { status },
    include: {
      branch: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
}

function getRouteScope(
  user: TransportUser
): Prisma.TransportRouteWhereInput {
  if (user.role === "SUPER_ADMIN") {
    return {};
  }

  if (user.role === "COLLEGE_ADMIN") {
    if (!user.organizationId) {
      throw new TransportServiceError(
        403,
        "College Admin is not assigned to an organization"
      );
    }

    return { organizationId: user.organizationId };
  }

  if (user.role === "BRANCH_ADMIN") {
    if (!user.branchId) {
      throw new TransportServiceError(
        403,
        "Branch Admin is not assigned to a branch"
      );
    }

    return { branchId: user.branchId };
  }

  throw new TransportServiceError(
    403,
    "You are not authorized to view transport routes"
  );
}

export async function getTransportRoutesService(
  user: TransportUser
) {
  return prisma.transportRoute.findMany({
    where: getRouteScope(user),
    include: {
      branch: {
        select: { id: true, name: true }
      },
      stops: {
        orderBy: { stopOrder: "asc" }
      }
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function createTransportRouteService(
  data: {
    branchId: string;
    routeName: string;
    routeCode: string;
    startingPoint: string;
    destination: string;
  },
  user: TransportUser
) {
  ensureCanManage(user);

  const branch = await prisma.branch.findUnique({
    where: { id: data.branchId },
    select: { id: true, organizationId: true }
  });

  if (!branch) {
    throw new TransportServiceError(404, "Branch not found");
  }

  if (
    user.role === "COLLEGE_ADMIN" &&
    branch.organizationId !== user.organizationId
  ) {
    throw new TransportServiceError(
      403,
      "You can manage routes only within your organization"
    );
  }

  if (
    user.role === "BRANCH_ADMIN" &&
    branch.id !== user.branchId
  ) {
    throw new TransportServiceError(
      403,
      "You can manage routes only within your branch"
    );
  }

  try {
    return await prisma.transportRoute.create({
      data: {
        organizationId: branch.organizationId,
        branchId: branch.id,
        routeName: data.routeName.trim(),
        routeCode: data.routeCode.trim().toUpperCase(),
        startingPoint: data.startingPoint.trim(),
        destination: data.destination.trim()
      },
      include: {
        branch: {
          select: { id: true, name: true }
        },
        stops: true
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new TransportServiceError(
        409,
        "This route code already exists in the organization"
      );
    }

    throw error;
  }
}

export async function updateTransportRouteService(
  id: string,
  data: {
    routeName?: string;
    routeCode?: string;
    startingPoint?: string;
    destination?: string;
  },
  user: TransportUser
) {
  ensureCanManage(user);

  const existing = await prisma.transportRoute.findFirst({
    where: { id, ...getRouteScope(user) }
  });

  if (!existing) {
    throw new TransportServiceError(404, "Route not found");
  }

  try {
    return await prisma.transportRoute.update({
      where: {
        id_organizationId: {
          id,
          organizationId: existing.organizationId
        }
      },
      data: {
        ...(data.routeName !== undefined && {
          routeName: data.routeName.trim()
        }),
        ...(data.routeCode !== undefined && {
          routeCode: data.routeCode.trim().toUpperCase()
        }),
        ...(data.startingPoint !== undefined && {
          startingPoint: data.startingPoint.trim()
        }),
        ...(data.destination !== undefined && {
          destination: data.destination.trim()
        })
      },
      include: {
        branch: {
          select: { id: true, name: true }
        },
        stops: {
          orderBy: { stopOrder: "asc" }
        }
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new TransportServiceError(
        409,
        "This route code already exists in the organization"
      );
    }

    throw error;
  }
}

export async function updateTransportRouteStatusService(
  id: string,
  status: "ACTIVE" | "INACTIVE",
  user: TransportUser
) {
  ensureCanManage(user);

  const existing = await prisma.transportRoute.findFirst({
    where: { id, ...getRouteScope(user) },
    select: { id: true, organizationId: true }
  });

  if (!existing) {
    throw new TransportServiceError(404, "Route not found");
  }

  return prisma.transportRoute.update({
    where: {
      id_organizationId: {
        id,
        organizationId: existing.organizationId
      }
    },
    data: { status },
    include: {
      branch: {
        select: { id: true, name: true }
      },
      stops: {
        orderBy: { stopOrder: "asc" }
      }
    }
  });
}

function getStopScope(user: TransportUser): Prisma.TransportStopWhereInput {
  if (user.role === "SUPER_ADMIN") return {};

  if (user.role === "COLLEGE_ADMIN") {
    if (!user.organizationId) {
      throw new TransportServiceError(403, "Organization not assigned");
    }
    return { route: { organizationId: user.organizationId } };
  }

  if (user.role === "BRANCH_ADMIN") {
    if (!user.branchId) {
      throw new TransportServiceError(403, "Branch not assigned");
    }
    return { route: { branchId: user.branchId } };
  }

  throw new TransportServiceError(403, "Not authorized to view stops");
}

async function ensureCanManageRoute(
  routeId: string,
  user: TransportUser
) {
  ensureCanManage(user);

  const route = await prisma.transportRoute.findFirst({
    where: { id: routeId, ...getRouteScope(user) } as Prisma.TransportRouteWhereInput,
    select: { id: true }
  });

  if (!route) {
    throw new TransportServiceError(404, "Route not found");
  }
}

export async function getTransportStopsService(
  routeId: string,
  user: TransportUser
) {
  const route = await prisma.transportRoute.findFirst({
    where: { id: routeId, ...getRouteScope(user) }
  });

  if (!route) throw new TransportServiceError(404, "Route not found");

  return prisma.transportStop.findMany({
    where: { routeId },
    orderBy: { stopOrder: "asc" }
  });
}

export async function createTransportStopService(
  routeId: string,
  data: { stopName: string; stopOrder: number },
  user: TransportUser
) {
  await ensureCanManageRoute(routeId, user);

  try {
    return await prisma.transportStop.create({
      data: {
        routeId,
        stopName: data.stopName.trim(),
        stopOrder: data.stopOrder
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new TransportServiceError(
        409,
        "That stop order is already used on this route"
      );
    }
    throw error;
  }
}

export async function updateTransportStopService(
  stopId: string,
  data: { stopName?: string; stopOrder?: number },
  user: TransportUser
) {
  const stop = await prisma.transportStop.findFirst({
    where: { id: stopId, ...getStopScope(user) }
  });

  if (!stop) throw new TransportServiceError(404, "Stop not found");

  await ensureCanManageRoute(stop.routeId, user);

  try {
    return await prisma.transportStop.update({
      where: { id: stopId },
      data: {
        ...(data.stopName !== undefined && {
          stopName: data.stopName.trim()
        }),
        ...(data.stopOrder !== undefined && {
          stopOrder: data.stopOrder
        })
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new TransportServiceError(
        409,
        "That stop order is already used on this route"
      );
    }
    throw error;
  }
}

export async function deleteTransportStopService(
  stopId: string,
  user: TransportUser
) {
  const stop = await prisma.transportStop.findFirst({
    where: { id: stopId, ...getStopScope(user) }
  });

  if (!stop) throw new TransportServiceError(404, "Stop not found");

  await ensureCanManageRoute(stop.routeId, user);

  const assignments = await prisma.studentTransportAssignment.count({
    where: {
      OR: [
        { pickupStopId: stopId },
        { dropoffStopId: stopId }
      ]
    }
  });

  if (assignments > 0) {
    throw new TransportServiceError(
      409,
      "This stop is referenced by student transport assignments and cannot be deleted"
    );
  }

  return prisma.transportStop.delete({
    where: { id: stopId }
  });
}


function getDriverScope(
  user: TransportUser
): Prisma.TransportDriverWhereInput {
  if (user.role === "SUPER_ADMIN") {
    return {};
  }

  if (user.role === "COLLEGE_ADMIN") {
    if (!user.organizationId) {
      throw new TransportServiceError(
        403,
        "College Admin is not assigned to an organization"
      );
    }

    return { organizationId: user.organizationId };
  }

  if (user.role === "BRANCH_ADMIN") {
    if (!user.branchId) {
      throw new TransportServiceError(
        403,
        "Branch Admin is not assigned to a branch"
      );
    }

    return { branchId: user.branchId };
  }

  throw new TransportServiceError(
    403,
    "You are not authorized to view transport drivers"
  );
}

export async function getTransportDriversService(
  user: TransportUser
) {
  return prisma.transportDriver.findMany({
    where: getDriverScope(user),
    include: {
      branch: {
        select: {
          id: true,
          name: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function createTransportDriverService(
  data: {
    branchId: string;
    fullName: string;
    phone: string;
    drivingLicenceNumber: string;
    licenceExpiry: Date;
  },
  user: TransportUser
) {
  ensureCanManage(user);

  const branch = await prisma.branch.findUnique({
    where: { id: data.branchId },
    select: {
      id: true,
      organizationId: true
    }
  });

  if (!branch) {
    throw new TransportServiceError(404, "Branch not found");
  }

  if (
    user.role === "COLLEGE_ADMIN" &&
    branch.organizationId !== user.organizationId
  ) {
    throw new TransportServiceError(
      403,
      "You can manage drivers only within your organization"
    );
  }

  if (
    user.role === "BRANCH_ADMIN" &&
    branch.id !== user.branchId
  ) {
    throw new TransportServiceError(
      403,
      "You can manage drivers only within your branch"
    );
  }

  return prisma.transportDriver.create({
    data: {
      organizationId: branch.organizationId,
      branchId: branch.id,
      fullName: data.fullName.trim(),
      phone: data.phone.trim(),
      drivingLicenceNumber: data.drivingLicenceNumber.trim(),
      licenceExpiry: data.licenceExpiry
    },
    include: {
      branch: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
}

export async function updateTransportDriverService(
  id: string,
  data: {
    fullName?: string;
    phone?: string;
    drivingLicenceNumber?: string;
    licenceExpiry?: Date;
  },
  user: TransportUser
) {
  ensureCanManage(user);

  const existing = await prisma.transportDriver.findFirst({
    where: {
      id,
      ...getDriverScope(user)
    }
  });

  if (!existing) {
    throw new TransportServiceError(404, "Driver not found");
  }

  return prisma.transportDriver.update({
    where: {
      id_organizationId: {
        id,
        organizationId: existing.organizationId
      }
    },
    data: {
      ...(data.fullName !== undefined && {
        fullName: data.fullName.trim()
      }),
      ...(data.phone !== undefined && {
        phone: data.phone.trim()
      }),
      ...(data.drivingLicenceNumber !== undefined && {
        drivingLicenceNumber: data.drivingLicenceNumber.trim()
      }),
      ...(data.licenceExpiry !== undefined && {
        licenceExpiry: data.licenceExpiry
      })
    },
    include: {
      branch: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
}

export async function updateTransportDriverStatusService(
  id: string,
  status: "ACTIVE" | "INACTIVE",
  user: TransportUser
) {
  ensureCanManage(user);

  const existing = await prisma.transportDriver.findFirst({
    where: {
      id,
      ...getDriverScope(user)
    },
    select: {
      id: true,
      organizationId: true
    }
  });

  if (!existing) {
    throw new TransportServiceError(404, "Driver not found");
  }

  return prisma.transportDriver.update({
    where: {
      id_organizationId: {
        id,
        organizationId: existing.organizationId
      }
    },
    data: { status },
    include: {
      branch: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
}

type VehicleRouteAssignmentData = {
  vehicleId: string;
  routeId: string;
  startDate: Date;
  endDate?: Date;
};

export async function getVehicleRouteAssignmentsService(
  user: TransportUser
) {
  return prisma.transportVehicleAssignment.findMany({
    where: {
      route: getRouteScope(user),
      vehicle: getVehicleScope(user)
    },
    include: {
      vehicle: {
        include: {
          branch: {
            select: { id: true, name: true }
          }
        }
      },
      route: {
        include: {
          branch: {
            select: { id: true, name: true }
          }
        }
      }
    },
    orderBy: {
      startDate: "desc"
    }
  });
}

export async function createVehicleRouteAssignmentService(
  data: VehicleRouteAssignmentData,
  user: TransportUser
) {
  ensureCanManage(user);

  if (
    data.endDate &&
    data.endDate < data.startDate
  ) {
    throw new TransportServiceError(
      400,
      "End date cannot be before start date"
    );
  }

  const [vehicle, route] = await Promise.all([
    prisma.transportVehicle.findFirst({
      where: {
        id: data.vehicleId,
        ...getVehicleScope(user)
      }
    }),
    prisma.transportRoute.findFirst({
      where: {
        id: data.routeId,
        ...getRouteScope(user)
      }
    })
  ]);

  if (!vehicle) {
    throw new TransportServiceError(404, "Vehicle not found");
  }

  if (!route) {
    throw new TransportServiceError(404, "Route not found");
  }

  if (
    vehicle.organizationId !== route.organizationId ||
    vehicle.branchId !== route.branchId
  ) {
    throw new TransportServiceError(
      400,
      "Vehicle and route must belong to the same branch and organization"
    );
  }

  if (
    vehicle.status !== "ACTIVE" ||
    route.status !== "ACTIVE"
  ) {
    throw new TransportServiceError(
      400,
      "Only active vehicles and routes can be assigned"
    );
  }

  const overlappingAssignment =
    await prisma.transportVehicleAssignment.findFirst({
      where: {
        routeId: route.id,
        status: "ACTIVE",
        startDate: {
          lte: data.endDate ?? new Date("9999-12-31")
        },
        OR: [
          { endDate: null },
          { endDate: { gte: data.startDate } }
        ]
      }
    });

  if (overlappingAssignment) {
    throw new TransportServiceError(
      409,
      "This route already has a vehicle assigned during the selected dates"
    );
  }

  return prisma.transportVehicleAssignment.create({
    data: {
      vehicleId: vehicle.id,
      routeId: route.id,
      startDate: data.startDate,
      endDate: data.endDate,
      status: "ACTIVE"
    },
    include: {
      vehicle: true,
      route: true
    }
  });
}

export async function endVehicleRouteAssignmentService(
  assignmentId: string,
  endDate: Date,
  user: TransportUser
) {
  ensureCanManage(user);

  const assignment =
    await prisma.transportVehicleAssignment.findFirst({
      where: {
        id: assignmentId,
        route: getRouteScope(user),
        vehicle: getVehicleScope(user)
      }
    });

  if (!assignment) {
    throw new TransportServiceError(
      404,
      "Vehicle route assignment not found"
    );
  }

  if (assignment.status !== "ACTIVE") {
    throw new TransportServiceError(
      409,
      "This assignment is already inactive"
    );
  }

  if (endDate < assignment.startDate) {
    throw new TransportServiceError(
      400,
      "End date cannot be before the assignment start date"
    );
  }

  return prisma.transportVehicleAssignment.update({
    where: {
      id: assignment.id
    },
    data: {
      endDate,
      status: "INACTIVE"
    },
    include: {
      vehicle: true,
      route: true
    }
  });
}

type DriverVehicleAssignmentData = {
  driverId: string;
  vehicleId: string;
  startDate: Date;
  endDate?: Date;
};

export async function getDriverVehicleAssignmentsService(
  user: TransportUser
) {
  return prisma.transportDriverAssignment.findMany({
    where: {
      driver: getDriverScope(user),
      vehicle: getVehicleScope(user)
    },
    include: {
      driver: {
        include: {
          branch: {
            select: { id: true, name: true }
          }
        }
      },
      vehicle: {
        include: {
          branch: {
            select: { id: true, name: true }
          }
        }
      }
    },
    orderBy: {
      startDate: "desc"
    }
  });
}

export async function createDriverVehicleAssignmentService(
  data: DriverVehicleAssignmentData,
  user: TransportUser
) {
  ensureCanManage(user);

  if (data.endDate && data.endDate < data.startDate) {
    throw new TransportServiceError(
      400,
      "End date cannot be before start date"
    );
  }

  const [driver, vehicle] = await Promise.all([
    prisma.transportDriver.findFirst({
      where: {
        id: data.driverId,
        ...getDriverScope(user)
      }
    }),
    prisma.transportVehicle.findFirst({
      where: {
        id: data.vehicleId,
        ...getVehicleScope(user)
      }
    })
  ]);

  if (!driver) {
    throw new TransportServiceError(404, "Driver not found");
  }

  if (!vehicle) {
    throw new TransportServiceError(404, "Vehicle not found");
  }

  if (
    driver.organizationId !== vehicle.organizationId ||
    driver.branchId !== vehicle.branchId
  ) {
    throw new TransportServiceError(
      400,
      "Driver and vehicle must belong to the same branch and organization"
    );
  }

  if (driver.status !== "ACTIVE" || vehicle.status !== "ACTIVE") {
    throw new TransportServiceError(
      400,
      "Only active drivers and vehicles can be assigned"
    );
  }

  const overlappingAssignment =
    await prisma.transportDriverAssignment.findFirst({
      where: {
        driverId: driver.id,
        status: "ACTIVE",
        startDate: {
          lte: data.endDate ?? new Date("9999-12-31")
        },
        OR: [
          { endDate: null },
          { endDate: { gte: data.startDate } }
        ]
      }
    });

  if (overlappingAssignment) {
    throw new TransportServiceError(
      409,
      "This driver already has an assignment during the selected dates"
    );
  }

  return prisma.transportDriverAssignment.create({
    data: {
      driverId: driver.id,
      vehicleId: vehicle.id,
      startDate: data.startDate,
      endDate: data.endDate,
      status: "ACTIVE"
    },
    include: {
      driver: true,
      vehicle: true
    }
  });
}

export async function endDriverVehicleAssignmentService(
  assignmentId: string,
  endDate: Date,
  user: TransportUser
) {
  ensureCanManage(user);

  const assignment =
    await prisma.transportDriverAssignment.findFirst({
      where: {
        id: assignmentId,
        driver: getDriverScope(user),
        vehicle: getVehicleScope(user)
      }
    });

  if (!assignment) {
    throw new TransportServiceError(
      404,
      "Driver vehicle assignment not found"
    );
  }

  if (assignment.status !== "ACTIVE") {
    throw new TransportServiceError(
      409,
      "This assignment is already inactive"
    );
  }

  if (endDate < assignment.startDate) {
    throw new TransportServiceError(
      400,
      "End date cannot be before the assignment start date"
    );
  }

  return prisma.transportDriverAssignment.update({
    where: { id: assignment.id },
    data: {
      endDate,
      status: "INACTIVE"
    },
    include: {
      driver: true,
      vehicle: true
    }
  });
}

type StudentTransportAssignmentData = {
  studentId: string;
  routeId: string;
  pickupStopId: string;
  dropoffStopId: string;
  startDate: Date;
  endDate?: Date;
};

function getStudentAssignmentScope(
  user: TransportUser
): Prisma.StudentTransportAssignmentWhereInput {
  if (user.role === "SUPER_ADMIN") {
    return {};
  }

  if (user.role === "COLLEGE_ADMIN") {
    if (!user.organizationId) {
      throw new TransportServiceError(
        403,
        "College Admin is not assigned to an organization"
      );
    }

    return {
      student: {
        branch: {
          organizationId: user.organizationId
        }
      }
    };
  }

  if (user.role === "BRANCH_ADMIN") {
    if (!user.branchId) {
      throw new TransportServiceError(
        403,
        "Branch Admin is not assigned to a branch"
      );
    }

    return {
      student: {
        branchId: user.branchId
      }
    };
  }

  throw new TransportServiceError(
    403,
    "You are not authorized to view student transport assignments"
  );
}

export async function getStudentTransportAssignmentsService(
  user: TransportUser
) {
  return prisma.studentTransportAssignment.findMany({
    where: {
      ...getStudentAssignmentScope(user),
      route: getRouteScope(user)
    },
    include: {
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          lastName: true,
          branchId: true
        }
      },
      route: {
        include: {
          branch: {
            select: { id: true, name: true }
          }
        }
      },
      pickupStop: true,
      dropoffStop: true
    },
    orderBy: {
      startDate: "desc"
    }
  });
}

export async function createStudentTransportAssignmentService(
  data: StudentTransportAssignmentData,
  user: TransportUser
) {
  ensureCanManage(user);

  if (data.endDate && data.endDate < data.startDate) {
    throw new TransportServiceError(
      400,
      "End date cannot be before start date"
    );
  }

  const [student, route] = await Promise.all([
    prisma.student.findFirst({
      where: {
        id: data.studentId,
        ...(user.role === "COLLEGE_ADMIN"
          ? {
              branch: {
                organizationId: user.organizationId!
              }
            }
          : user.role === "BRANCH_ADMIN"
            ? { branchId: user.branchId! }
            : {})
      },
      include: {
        branch: {
          select: {
            id: true,
            organizationId: true
          }
        }
      }
    }),

    prisma.transportRoute.findFirst({
      where: {
        id: data.routeId,
        ...getRouteScope(user)
      }
    })
  ]);

  if (!student) {
    throw new TransportServiceError(
      404,
      "Student not found in your permitted scope"
    );
  }

  if (!route) {
    throw new TransportServiceError(404, "Route not found");
  }

  if (
    student.branchId !== route.branchId ||
    student.branch.organizationId !== route.organizationId
  ) {
    throw new TransportServiceError(
      400,
      "Student and route must belong to the same branch and organization"
    );
  }

  if (route.status !== "ACTIVE") {
    throw new TransportServiceError(
      400,
      "Students can only be assigned to active routes"
    );
  }

  const [pickupStop, dropoffStop] = await Promise.all([
    prisma.transportStop.findFirst({
      where: {
        id: data.pickupStopId,
        routeId: route.id
      }
    }),
    prisma.transportStop.findFirst({
      where: {
        id: data.dropoffStopId,
        routeId: route.id
      }
    })
  ]);

  if (!pickupStop || !dropoffStop) {
    throw new TransportServiceError(
      400,
      "Pickup and drop-off stops must belong to the selected route"
    );
  }

  const overlappingAssignment =
    await prisma.studentTransportAssignment.findFirst({
      where: {
        studentId: student.id,
        status: "ACTIVE",
        startDate: {
          lte: data.endDate ?? new Date("9999-12-31")
        },
        OR: [
          { endDate: null },
          { endDate: { gte: data.startDate } }
        ]
      }
    });

  if (overlappingAssignment) {
    throw new TransportServiceError(
      409,
      "This student already has a transport assignment during the selected dates"
    );
  }

  return prisma.studentTransportAssignment.create({
    data: {
      studentId: student.id,
      routeId: route.id,
      pickupStopId: pickupStop.id,
      dropoffStopId: dropoffStop.id,
      startDate: data.startDate,
      endDate: data.endDate,
      status: "ACTIVE"
    },
    include: {
      student: true,
      route: true,
      pickupStop: true,
      dropoffStop: true
    }
  });
}

export async function updateStudentTransportAssignmentService(
  assignmentId: string,
  data: Partial<StudentTransportAssignmentData>,
  user: TransportUser
) {
  ensureCanManage(user);

  const existing =
    await prisma.studentTransportAssignment.findFirst({
      where: {
        id: assignmentId,
        ...getStudentAssignmentScope(user),
        route: getRouteScope(user)
      }
    });

  if (!existing) {
    throw new TransportServiceError(
      404,
      "Student transport assignment not found"
    );
  }

  if (existing.status !== "ACTIVE") {
    throw new TransportServiceError(
      409,
      "Only active assignments can be edited"
    );
  }

  const startDate = data.startDate ?? existing.startDate;
  const endDate =
    data.endDate !== undefined ? data.endDate : existing.endDate;

  if (endDate && endDate < startDate) {
    throw new TransportServiceError(
      400,
      "End date cannot be before start date"
    );
  }

  const studentId = data.studentId ?? existing.studentId;
  const routeId = data.routeId ?? existing.routeId;
  const pickupStopId = data.pickupStopId ?? existing.pickupStopId;
  const dropoffStopId = data.dropoffStopId ?? existing.dropoffStopId;

  // Reuse the creation service's validation by checking each
  // selected student, route and stop explicitly.
  const [student, route, pickupStop, dropoffStop] =
    await Promise.all([
      prisma.student.findFirst({
        where: {
          id: studentId,
          ...(user.role === "COLLEGE_ADMIN"
            ? {
                branch: {
                  organizationId: user.organizationId!
                }
              }
            : user.role === "BRANCH_ADMIN"
              ? { branchId: user.branchId! }
              : {})
        },
        include: {
          branch: {
            select: {
              id: true,
              organizationId: true
            }
          }
        }
      }),
      prisma.transportRoute.findFirst({
        where: {
          id: routeId,
          ...getRouteScope(user)
        }
      }),
      prisma.transportStop.findFirst({
        where: { id: pickupStopId, routeId }
      }),
      prisma.transportStop.findFirst({
        where: { id: dropoffStopId, routeId }
      })
    ]);

  if (!student) {
    throw new TransportServiceError(404, "Student not found");
  }

  if (!route) {
    throw new TransportServiceError(404, "Route not found");
  }

  if (
    student.branchId !== route.branchId ||
    student.branch.organizationId !== route.organizationId
  ) {
    throw new TransportServiceError(
      400,
      "Student and route must belong to the same branch and organization"
    );
  }

  if (route.status !== "ACTIVE") {
    throw new TransportServiceError(
      400,
      "Students can only be assigned to active routes"
    );
  }

  if (!pickupStop || !dropoffStop) {
    throw new TransportServiceError(
      400,
      "Pickup and drop-off stops must belong to the selected route"
    );
  }

  const overlappingAssignment =
    await prisma.studentTransportAssignment.findFirst({
      where: {
        id: { not: existing.id },
        studentId,
        status: "ACTIVE",
        startDate: {
          lte: endDate ?? new Date("9999-12-31")
        },
        OR: [
          { endDate: null },
          { endDate: { gte: startDate } }
        ]
      }
    });

  if (overlappingAssignment) {
    throw new TransportServiceError(
      409,
      "This student already has an assignment during the selected dates"
    );
  }

  return prisma.studentTransportAssignment.update({
    where: { id: existing.id },
    data: {
      studentId,
      routeId,
      pickupStopId,
      dropoffStopId,
      startDate,
      endDate
    },
    include: {
      student: true,
      route: true,
      pickupStop: true,
      dropoffStop: true
    }
  });
}

export async function endStudentTransportAssignmentService(
  assignmentId: string,
  endDate: Date,
  user: TransportUser
) {
  ensureCanManage(user);

  const assignment =
    await prisma.studentTransportAssignment.findFirst({
      where: {
        id: assignmentId,
        ...getStudentAssignmentScope(user),
        route: getRouteScope(user)
      }
    });

  if (!assignment) {
    throw new TransportServiceError(
      404,
      "Student transport assignment not found"
    );
  }

  if (assignment.status !== "ACTIVE") {
    throw new TransportServiceError(
      409,
      "This assignment is already inactive"
    );
  }

  if (endDate < assignment.startDate) {
    throw new TransportServiceError(
      400,
      "End date cannot be before the assignment start date"
    );
  }

  return prisma.studentTransportAssignment.update({
    where: { id: assignment.id },
    data: {
      endDate,
      status: "INACTIVE"
    },
    include: {
      student: true,
      route: true,
      pickupStop: true,
      dropoffStop: true
    }
  });
}

export async function getTransportDashboardService(
  user: TransportUser
) {
  const vehicleScope = getVehicleScope(user);
  const routeScope = getRouteScope(user);
  const driverScope = getDriverScope(user);
  const studentAssignmentScope = getStudentAssignmentScope(user);

  const [
    totalVehicles,
    totalRoutes,
    totalDrivers,
    assignedStudents,
  ] = await Promise.all([
    prisma.transportVehicle.count({
      where: {
        ...vehicleScope,
        status: "ACTIVE",
      },
    }),

    prisma.transportRoute.count({
      where: {
        ...routeScope,
        status: "ACTIVE",
      },
    }),

    prisma.transportDriver.count({
      where: {
        ...driverScope,
        status: "ACTIVE",
      },
    }),

    prisma.studentTransportAssignment.count({
      where: {
        ...studentAssignmentScope,
        route: routeScope,
        status: "ACTIVE",
      },
    }),
  ]);

  return {
    totalVehicles,
    totalRoutes,
    totalDrivers,
    assignedStudents,
  };
}
