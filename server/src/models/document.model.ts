import mongoose, { Schema, Document } from "mongoose";

export interface DocumentEntity extends Document {
  documentId: string;
  userId: string;
  content: unknown;
  version: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<DocumentEntity>(
  {
    documentId: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    content: { type: Schema.Types.Mixed, default: {} },
    version: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

export const DocumentModel = mongoose.model<DocumentEntity>("Document", documentSchema);