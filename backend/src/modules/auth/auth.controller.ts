import { Request, Response } from "express";
import { loginSchema } from "./auth.schema.js";
import { login } from "./auth.service.js";

export async function loginController(req: Request, res: Response) {
  try {
    const data = loginSchema.parse(req.body);
    const result = await login(data.email, data.password);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error instanceof Error ? error.message : "Login failed"
    });
  }
}