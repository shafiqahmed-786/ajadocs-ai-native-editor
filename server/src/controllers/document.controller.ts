import { Request, Response, NextFunction } from "express";
import {
  saveDocumentService,
  getDocumentService,
  deleteDocumentService,
  listDocumentsService,
} from "../services/document.service";
import { success, notFound, forbidden, conflict } from "../../utils/response";

export const saveDocumentController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { documentId, content, version } = req.body;
    const userId = (req as any).userId;

    const doc = await saveDocumentService(userId, documentId, content, version);

    success(res, doc, "Document saved successfully");
  } catch (error) {
    next(error);
  }
};

export const getDocumentController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { documentId } = req.params;
    const userId = (req as any).userId;

    const doc = await getDocumentService(userId, documentId);

    if (!doc) {
      return notFound(res, "Document not found");
    }

    success(res, doc, "Document retrieved successfully");
  } catch (error) {
    next(error);
  }
};

export const deleteDocumentController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { documentId } = req.params;
    const userId = (req as any).userId;

    await deleteDocumentService(userId, documentId);

    success(res, { success: true }, "Document deleted successfully");
  } catch (error) {
    next(error);
  }
};

export const listDocumentsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).userId;

    const docs = await listDocumentsService(userId);

    success(res, docs, "Documents retrieved successfully");
  } catch (error) {
    next(error);
  }
};