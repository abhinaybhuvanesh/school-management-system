import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import type { Request, Response } from "express";
import {
  createStudentSchema,
  studentIdSchema,
  studentListQuerySchema,
  updateStudentSchema
} from "./student.schema.js";
import {
  createStudent,
  deactivateStudent,
  getStudent,
  listStudents,
  StudentServiceError,
  updateStudent
} from "./student.service.js";

function sendError(res: Response, error: unknown) {
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Invalid request",
      errors: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message
      }))
    });
    return;
  }

  if (error instanceof StudentServiceError) {
    res.status(error.statusCode).json({ success: false, message: error.message });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    res.status(409).json({ success: false, message: "A record with those values already exists" });
    return;
  }

  res.status(500).json({ success: false, message: "Internal server error" });
}

export async function createStudentController(req: Request, res: Response): Promise<void> {
  try {
    const input = createStudentSchema.parse(req.body);
    const student = await createStudent(input);
    res.status(201).json({ success: true, data: student });
  } catch (error) {
    sendError(res, error);
  }
}

export async function getStudentController(req: Request<{ id: string }>, res: Response): Promise<void> {
  try {
    const id = studentIdSchema.parse(req.params.id);
    const student = await getStudent(id);
    res.status(200).json({ success: true, data: student });
  } catch (error) {
    sendError(res, error);
  }
}

export async function listStudentsController(req: Request, res: Response): Promise<void> {
  try {
    const query = studentListQuerySchema.parse(req.query);
    const result = await listStudents(query);
    res.status(200).json({
      success: true,
      data: result.students,
      pagination: result.pagination
    });
  } catch (error) {
    sendError(res, error);
  }
}

export async function updateStudentController(req: Request<{ id: string }>, res: Response): Promise<void> {
  try {
    const id = studentIdSchema.parse(req.params.id);
    const input = updateStudentSchema.parse(req.body);
    const student = await updateStudent(id, input);
    res.status(200).json({ success: true, data: student });
  } catch (error) {
    sendError(res, error);
  }
}

export async function deleteStudentController(req: Request<{ id: string }>, res: Response): Promise<void> {
  try {
    const id = studentIdSchema.parse(req.params.id);
    const student = await deactivateStudent(id);
    res.status(200).json({
      success: true,
      message: "Student deactivated; the record was retained",
      data: student
    });
  } catch (error) {
    sendError(res, error);
  }
}