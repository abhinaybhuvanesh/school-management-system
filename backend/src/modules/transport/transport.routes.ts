
import { Router } from "express";
import {
  getTransportVehiclesController,
  createTransportVehicleController,
  updateTransportVehicleController,
  updateTransportVehicleStatusController,
  getTransportRoutesController,
createTransportRouteController,
updateTransportRouteController,
updateTransportRouteStatusController,
getTransportStopsController,
createTransportStopController,
updateTransportStopController,
deleteTransportStopController,
getTransportDriversController,
createTransportDriverController,
updateTransportDriverController,
updateTransportDriverStatusController,
getVehicleRouteAssignmentsController,
createVehicleRouteAssignmentController,
endVehicleRouteAssignmentController,
getDriverVehicleAssignmentsController,
createDriverVehicleAssignmentController,
endDriverVehicleAssignmentController,
getStudentTransportAssignmentsController,
createStudentTransportAssignmentController,
updateStudentTransportAssignmentController,
endStudentTransportAssignmentController,
getTransportDashboardController
} from "./transport.controller.js";
import { authenticateToken as authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/authorize.middleware.js";

const router = Router();

router.use(authenticate);
router.get(
  "/dashboard",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getTransportDashboardController
);

router.get(
  "/vehicles",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getTransportVehiclesController
);

router.post(
  "/vehicles",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  createTransportVehicleController
);

router.patch(
  "/vehicles/:id",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  updateTransportVehicleController
);

router.patch(
  "/vehicles/:id/status",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  updateTransportVehicleStatusController
);

router.get(
  "/routes",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getTransportRoutesController
);

router.post(
  "/routes",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  createTransportRouteController
);

router.patch(
  "/routes/:id",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  updateTransportRouteController
);

router.patch(
  "/routes/:id/status",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  updateTransportRouteStatusController
);


router.get(
  "/routes/:id/stops",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getTransportStopsController
);

router.post(
  "/routes/:id/stops",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  createTransportStopController
);

router.patch(
  "/stops/:id",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  updateTransportStopController
);

router.delete(
  "/stops/:id",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  deleteTransportStopController
);


router.get(
  "/drivers",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getTransportDriversController
);

router.post(
  "/drivers",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  createTransportDriverController
);

router.patch(
  "/drivers/:id",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  updateTransportDriverController
);

router.patch(
  "/drivers/:id/status",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  updateTransportDriverStatusController
);

router.get(
  "/vehicle-assignments",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getVehicleRouteAssignmentsController
);

router.post(
  "/vehicle-assignments",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  createVehicleRouteAssignmentController
);

router.patch(
  "/vehicle-assignments/:id/end",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  endVehicleRouteAssignmentController
);


router.get(
  "/driver-assignments",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getDriverVehicleAssignmentsController
);

router.post(
  "/driver-assignments",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  createDriverVehicleAssignmentController
);

router.patch(
  "/driver-assignments/:id/end",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  endDriverVehicleAssignmentController
);

router.get(
  "/student-assignments",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getStudentTransportAssignmentsController
);

router.post(
  "/student-assignments",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  createStudentTransportAssignmentController
);

router.patch(
  "/student-assignments/:id",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  updateStudentTransportAssignmentController
);

router.patch(
  "/student-assignments/:id/end",
  authorize("COLLEGE_ADMIN", "BRANCH_ADMIN"),
  endStudentTransportAssignmentController
);

export default router;
