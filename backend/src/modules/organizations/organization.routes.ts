
import { Router } from "express";
import { listOrganizationsController } from "./organization.controller.js";

const router = Router();

router.get("/", listOrganizationsController);

export default router;
