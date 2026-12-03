import { Schema, model, type Types, type HydratedDocument } from "mongoose";

export interface IPayment {
  userId: Types.ObjectId;
  amount: number;
  currency: "usd" | "eur" | "gbp" | "try" | "aud";
  paymentIntentId: string;
  status: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type PaymentDocument = HydratedDocument<IPayment>;

const PaymentSchema = new Schema<IPayment>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      enum: ["usd", "eur", "gbp", "try", "aud"],
      required: true,
    },
    paymentIntentId: {
      type: String,
      required: true,
    },
    status: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: "payments",
    timestamps: true,
  }
);

export const Payment = model<IPayment>("Payment", PaymentSchema);