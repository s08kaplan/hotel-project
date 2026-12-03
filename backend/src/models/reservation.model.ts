import { Schema, model, type Types, type HydratedDocument } from "mongoose";

export type ReservationStatus = "not booked" | "waiting" | "payment successful";

export interface IReservation {
  userId: Types.ObjectId;
  roomId: Types.ObjectId;
  arrival_date: Date;
  departure_date: Date;
  guest_number: number;
  night?: number;
  price?: number;
  totalPrice?: number;
  status: ReservationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type ReservationDocument = HydratedDocument<IReservation>;

const ReservationSchema = new Schema<IReservation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    arrival_date: {
      type: Date,
      required: [true, "Please enter your arrival_date in YEAR-MONTH-DAY format"],
    },
    departure_date: {
      type: Date,
      required: [true, "Please enter your departure_date in YEAR-MONTH-DAY format"],
    },
    guest_number: {
      type: Number,
      default: 1,
    },
    night: {
      type: Number,
      set: function (this: IReservation) {
        const arrival = new Date(this.arrival_date);
        const departure = new Date(this.departure_date);
        const difference = departure.getTime() - arrival.getTime();
        const millisecondsPerDay = 1000 * 60 * 60 * 24;
        return Math.floor(difference / millisecondsPerDay);
      },
    },
    price: {
      type: Number,
    },
    totalPrice: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["not booked", "waiting", "payment successful"],
      default: "not booked",
    },
  },
  {
    collection: "reservations",
    timestamps: true,
  }
);

export const Reservation = model<IReservation>("Reservation", ReservationSchema);