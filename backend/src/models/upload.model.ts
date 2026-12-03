import { Schema, model, type HydratedDocument } from "mongoose";

export interface IUpload {
  filename?: string;
  path?: string;
  originalName?: string;
  mimetype?: string;
  size?: number;
  type?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type UploadDocument = HydratedDocument<IUpload>;

const UploadSchema = new Schema<IUpload>(
  {
    filename: String,
    path: String,
    originalName: String,
    mimetype: String,
    size: Number,
    type: String,
  },
  {
    collection: "uploads",
    timestamps: true,
  }
);

export const Upload = model<IUpload>("Upload", UploadSchema);