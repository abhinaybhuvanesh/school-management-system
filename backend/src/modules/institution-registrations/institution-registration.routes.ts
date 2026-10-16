
import { Router } from "express";
import { createInstitutionRegistrationController } from "./institution-registration.controller.js";

const router = Router();

router.post("/", createInstitutionRegistrationController);

export default router;
