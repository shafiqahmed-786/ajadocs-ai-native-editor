import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import mongoose from "mongoose";
import { JsonWebTokenError } from "jsonwebtoken";
import {
  AppError,
  BadRequestError,
  ValidationError,
} from "../../utils/errors";
import { logger } from "../utils/logger";
import { serverError, badRequest } from "../../utils/response";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requestId = (req as any).requestId || "unknown";

  logger.error({
    requestId,
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      path: e.path.join("."),
      message: e.message,
    }));
    return badRequest(res, "Validation failed", errors);
  }

  // Mongoose validation errors
  if (err instanceof mongoose.Error.ValidationError) {
    return badRequest(res, err.message);
  }

  // Mongoose duplicate key error
  if (
    err instanceof mongoose.mongo.MongoError &&
    (err as any).code === 11000
  ) {
    return badRequest(res, "Duplicate entry");
  }

  // JWT errors
  if (err instanceof JsonWebTokenError) {
    return badRequest(res, "Invalid token");
  }

  // Custom AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }

  // Unknown errors
  return serverError(res, "Internal server error");
};