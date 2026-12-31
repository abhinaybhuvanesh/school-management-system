import { Router } from "express";
import {
  createInstitutionRegistrationController,
  listInstitutionRegistrationsController,
  approveInstitutionRegistrationController,
  rejectInstitutionRegistrationController,
} from "./institution-registration.controller.js";

const router = Router();
router.post("/", createInstitutionRegistrationController);
router.get("/", listInstitutionRegistrationsController);
router.patch("/:id/approve", approveInstitutionRegistrationController);
router.patch("/:id/reject", rejectInstitutionRegistrationController);

export default router;
