import { Router } from "express";
import {
  createStudentController,
  deleteStudentController,
  getStudentController,
  listStudentsController,
  updateStudentController
} from "./student.controller.js";

const router = Router();

router.post("/", createStudentController);
router.get("/", listStudentsController);
router.get("/:id", getStudentController);
router.put("/:id", updateStudentController);
router.delete("/:id", deleteStudentController);

export default router;