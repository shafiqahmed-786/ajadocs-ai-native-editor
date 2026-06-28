import { documentRepository } from "../repositories/document.repository";
import { redis } from "../config/redis";
import { ForbiddenError, NotFoundError, ConflictError } from "../../utils/errors";

export const saveDocumentService = async (
  userId: string,
  documentId: string,
  content: unknown,
  version: number
) => {
  const existing = await documentRepository.findById(documentId);

  if (!existing) {
    const doc = await documentRepository.create({
      documentId,
      userId,
      content,
      version: 0,
    });

    // Invalidate cache
    await redis.del(`doc:${documentId}`);

    return doc;
  }

  // Check ownership
  if (existing.userId !== userId) {
    throw new ForbiddenError("Access denied");
  }

  if (existing.version !== version) {
    throw new ConflictError("Version conflict");
  }

  const updated = await documentRepository.update(documentId, {
    content,
    version: version + 1,
  });

  // Invalidate cache
  await redis.del(`doc:${documentId}`);

  return updated;
};

export const getDocumentService = async (
  userId: string,
  documentId: string
) => {
  const cacheKey = `doc:${documentId}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    const doc = JSON.parse(cached);
    // Verify ownership
    if (doc.userId !== userId) {
      throw new ForbiddenError("Access denied");
    }
    return doc;
  }

  const doc = await documentRepository.findById(documentId);

  if (!doc) {
    return null;
  }

  // Verify ownership
  if (doc.userId !== userId) {
    throw new ForbiddenError("Access denied");
  }

  await redis.set(cacheKey, JSON.stringify(doc), "EX", 60);

  return doc;
};

export const deleteDocumentService = async (
  userId: string,
  documentId: string
) => {
  const doc = await documentRepository.findById(documentId);

  if (!doc) {
    throw new NotFoundError("Document not found");
  }

  if (doc.userId !== userId) {
    throw new ForbiddenError("Access denied");
  }

  await documentRepository.delete(documentId);
  await redis.del(`doc:${documentId}`);

  return { success: true };
};

export const listDocumentsService = async (userId: string) => {
  return documentRepository.findByUserId(userId);
};