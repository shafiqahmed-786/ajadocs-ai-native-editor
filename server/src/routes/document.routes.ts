import { Router } from "express";
import {
  saveDocumentController,
  getDocumentController,
  deleteDocumentController,
  listDocumentsController,
} from "../controllers/document.controller";
import { validate } from "../middlewares/validate.middleware";
import { saveDocumentSchema } from "../schemas/document.schema";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validate(saveDocumentSchema),
  saveDocumentController
);

router.get("/", authMiddleware, listDocumentsController);
router.get("/:documentId", authMiddleware, getDocumentController);
router.delete("/:documentId", authMiddleware, deleteDocumentController);

export default router;