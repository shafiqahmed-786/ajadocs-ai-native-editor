import { Response } from "express";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export const success = <T>(res: Response, data: T, message = "Success") => {
  return res.status(200).json({
    success: true,
    data,
    message,
  } as ApiResponse<T>);
};

export const created = <T>(res: Response, data: T, message = "Created") => {
  return res.status(201).json({
    success: true,
    data,
    message,
  } as ApiResponse<T>);
};

export const badRequest = (res: Response, message = "Bad request", errors?: any) => {
  return res.status(400).json({
    success: false,
    error: message,
    errors,
  } as ApiResponse);
};

export const unauthorized = (res: Response, message = "Unauthorized") => {
  return res.status(401).json({
    success: false,
    error: message,
  } as ApiResponse);
};

export const forbidden = (res: Response, message = "Forbidden") => {
  return res.status(403).json({
    success: false,
    error: message,
  } as ApiResponse);
};

export const notFound = (res: Response, message = "Not found") => {
  return res.status(404).json({
    success: false,
    error: message,
  } as ApiResponse);
};

export const conflict = (res: Response, message = "Conflict") => {
  return res.status(409).json({
    success: false,
    error: message,
  } as ApiResponse);
};

export const serverError = (res: Response, message = "Internal server error") => {
  return res.status(500).json({
    success: false,
    error: message,
  } as ApiResponse);
};