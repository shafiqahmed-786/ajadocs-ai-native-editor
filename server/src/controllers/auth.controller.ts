import { Request, Response, NextFunction } from "express";
import { registerService, loginService } from "../services/auth.service";
import { created, unauthorized } from "../../utils/response";

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password, name } = req.body;

    const result = await registerService(email, password, name);

    created(res, result, "User registered successfully");
  } catch (error) {
    next(error);
  }
};

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    const result = await loginService(email, password);

    created(res, result, "Login successful");
  } catch (error) {
    next(error);
  }
};