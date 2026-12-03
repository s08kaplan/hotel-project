import { Schema, model, type HydratedDocument, type Model, type Types } from "mongoose";

export interface IRating {
  value: 0 | 1 | 2 | 3 | 4 | 5;
  userId: Types.ObjectId | string;
}

export interface IRoom {
  roomNumber: "A1" | "A2" | "A3" | "A4" | "A5" | "A6" | "A7";
  bedType: "single" | "double" | "family" | "king";
  description?: string;
  price: number;
  image: string[];
  ratings: IRating[];
  averageRating: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRoomMethods {
  calculateAverageRating(): number;
}

export type RoomDocument = HydratedDocument<IRoom, IRoomMethods>;
export type RoomModel = Model<IRoom, Record<string, never>, IRoomMethods>;

const RoomSchema = new Schema<IRoom, RoomModel, IRoomMethods>(
  {
    roomNumber: {
      type: String,
      enum: {
        values: ["A1", "A2", "A3", "A4", "A5", "A6", "A7"],
        message: "Please select correct room number",
      },
      trim: true,
      required: [true, "Room number is required"],
      unique: true,
    },
    bedType: {
      type: String,
      trim: true,
      required: [true, "Room type is required"],
      enum: {
        values: ["single", "double", "family", "king"],
        message: "Please select correct room type",
      },
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
    },
    image: {
      type: [String],
      default: [],
    },
    ratings: [
      {
        value: {
          type: Number,
          required: true,
          enum: [0, 1, 2, 3, 4, 5],
        },
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
      },
    ],
    averageRating: {
      type: Number,
      default: 0,
    },
  },
  {
    collection: "rooms",
    timestamps: true,
  }
);

RoomSchema.methods.calculateAverageRating = function (this: RoomDocument): number {
  if (this.ratings.length === 0) return 0;
  const sum = this.ratings.reduce((acc, rating) => acc + rating.value, 0);
  return sum / this.ratings.length;
};

RoomSchema.pre("save", function (this: RoomDocument) {
  this.averageRating = this.calculateAverageRating();
});

export const Room = model<IRoom, RoomModel>("Room", RoomSchema);