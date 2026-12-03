import { Schema, model, type HydratedDocument } from "mongoose";
import { emailValidate, passwordEncrypt } from "../helpers/validationHelpers.js";

export interface IUser {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  isActive: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  isDeleted: boolean;
  maidenName?: string;
  age?: number;
  gender?: string;
  birthDate?: Date;
  phoneNumber?: string;
  address?: {
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  };
  image?: string;
  bank?: {
    cardExpire?: string;
    cardNumber?: string;
    cardType?: string;
    currency?: "usd" | "eur" | "gbp" | "try" | "aud";
    IBAN?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      trim: true,
      required: true,
      unique: true,
      index: true,
    },
    firstName: {
      type: String,
      trim: true,
      required: true,
    },
    lastName: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      unique: true,
      index: true,
      required: true,
      set: (email: string) => emailValidate(email),
    },
    password: {
      type: String,
      trim: true,
      required: true,
      set: (password: string) => passwordEncrypt(password),
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    isStaff: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    maidenName: {
      type: String,
      trim: true,
    },
    age: Number,
    gender: String,
    birthDate: Date,
    phoneNumber: String,
    address: {
      address: String,
      city: String,
      state: String,
      postalCode: String,
    },
    image: {
      type: String,
      trim: true,
    },
    bank: {
      cardExpire: { type: String, trim: true },
      cardNumber: { type: String, trim: true },
      cardType: String,
      currency: {
        type: String,
        enum: ["usd", "eur", "gbp", "try", "aud"],
      },
      IBAN: { type: String, trim: true },
    },
  },
  {
    collection: "users",
    timestamps: true,
  }
);

export const User = model<IUser>("User", UserSchema);