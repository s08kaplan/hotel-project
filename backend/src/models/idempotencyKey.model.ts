import mongoose, { Schema, type Document, type Model } from "mongoose";

export type IdempotencyStatus = "processing" | "completed";

export interface IdempotencyKeyDoc extends Document {
  key: string;
  userId: mongoose.Types.ObjectId;
  method: string;
  path: string;
  requestHash: string;
  status: IdempotencyStatus;
  responseStatus?: number;
  responseBody?: unknown;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const idempotencyKeySchema = new Schema<IdempotencyKeyDoc>(
  {
    key: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    method: { type: String, required: true },
    path: { type: String, required: true },
    requestHash: { type: String, required: true },
    status: {
      type: String,
      enum: ["processing", "completed"],
      default: "processing",
    },
    responseStatus: { type: Number },
    responseBody: { type: Schema.Types.Mixed },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

idempotencyKeySchema.index(
  { key: 1, userId: 1, method: 1, path: 1 },
  { unique: true }
);

export const IdempotencyKey: Model<IdempotencyKeyDoc> =
  mongoose.models.IdempotencyKey ||
  mongoose.model<IdempotencyKeyDoc>("IdempotencyKey", idempotencyKeySchema);