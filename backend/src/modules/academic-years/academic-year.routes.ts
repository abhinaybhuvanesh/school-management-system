import { Router } from "express";

import {
  createAcademicYearController,
  getAcademicYearsController,
  getAcademicYearByIdController,
  updateAcademicYearController,
  updateAcademicYearActivationController,
} from "./academic-year.controller.js";

import { authenticateToken } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/authorize.middleware.js";

const router = Router();

router.use(authenticateToken);

router.get(
  "/",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getAcademicYearsController
);

router.get(
  "/:id",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN", "BRANCH_ADMIN"),
  getAcademicYearByIdController
);

router.post(
  "/",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN"),
  createAcademicYearController
);

router.patch(
  "/:id",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN"),
  updateAcademicYearController
);

router.patch(
  "/:id/activation",
  authorize("SUPER_ADMIN", "COLLEGE_ADMIN"),
  updateAcademicYearActivationController
);

export default router;
