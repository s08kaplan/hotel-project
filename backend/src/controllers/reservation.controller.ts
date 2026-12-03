/* import type { Request, Response } from "express";
import { Reservation } from "../models/reservation.model.js";
import { User } from "../models/user.model.js";
import { Room, type IRoom } from "../models/room.model.js";
import { Payment } from "../models/payment.model.js";
import { nightCalc } from "../helpers/reservationFunctions.js";

export const reservationController = {
  list: async (_req: Request, res: Response): Promise<void> => {
    const data = await res.getModelList(Reservation, {}, ["userId", "roomId"]);
    res.status(200).send({
      error: false,
      details: await res.getModelListDetails(Reservation),
      data,
    });
  },

  create: async (req: Request, res: Response): Promise<void> => {
    const { username, guest_number, departure_date, arrival_date, roomNumber } =
      req.body as {
        username: string;
        guest_number?: number;
        departure_date: string;
        arrival_date: string;
        roomNumber: string;
      };

    const arrival = new Date(arrival_date).getTime();
    const departure = new Date(departure_date).getTime();
    const currentDate = Date.now();

    if (
      Number.isNaN(arrival) ||
      Number.isNaN(departure) ||
      currentDate > arrival ||
      currentDate > departure ||
      arrival > departure
    ) {
      res.errorStatusCode = 400;
      throw new Error("Please enter valid dates");
    }

    const user = await User.findOne({ username });
    if (!user) {
      res.errorStatusCode = 404;
      throw new Error("User not found");
    }

   const roomInfo = await Room.findOne({
      roomNumber: roomNumber as IRoom["roomNumber"],
    });
    if (!roomInfo) {
      res.errorStatusCode = 404;
      throw new Error("Room not found");
    }

    const existingUserReservation = await Reservation.findOne({
      userId: user._id,
      roomId: roomInfo._id,
      $or: [
        {
          arrival_date: { $lte: new Date(departure_date) },
          departure_date: { $gte: new Date(arrival_date) },
        },
      ],
    });

    if (existingUserReservation) {
      res.errorStatusCode = 409;
      throw new Error(
        "You have already reserved this room for the requested period"
      );
    }

    const existingReservation = await Reservation.findOne({
      roomId: roomInfo._id,
      $or: [
        {
          arrival_date: { $lte: new Date(departure_date) },
          departure_date: { $gte: new Date(arrival_date) },
        },
      ],
    });

    if (existingReservation) {
      res.errorStatusCode = 409;
      throw new Error("This room is already reserved for the requested period");
    }

    const nights = nightCalc(arrival_date, departure_date);
    const unitPrice = roomInfo.price;
    const totalPrice = nights * unitPrice;

    let reservation = await Reservation.create({
      userId: user._id,
      roomId: roomInfo._id,
      arrival_date: new Date(arrival_date),
      departure_date: new Date(departure_date),
      guest_number: guest_number ?? 1,
      night: nights,
      price: unitPrice,
      totalPrice,
      status: "waiting",
    });

    const timer = setTimeout(async () => {
      try {
        const payment = await Payment.findOne({ userId: user._id }).sort({
          createdAt: -1,
        });
        reservation = (await Reservation.findByIdAndUpdate(
          reservation._id,
          {
            status: payment && payment.status ? "payment successful" : "not booked",
          },
          { new: true }
        ))!;
      } catch (err) {
        console.error("Reservation payment check error:", err);
      }
    }, 3 * 60 * 1000);
    timer.unref();

    res.status(201).send({
      error: false,
      data: reservation,
    });
  },

  read: async (req: Request, res: Response): Promise<void> => {
    const currentUser = req.user || undefined;
    const filter = (req.query.filter as Record<string, string> | undefined) || {};
    const customFilter: Record<string, unknown> = {};

    if (filter.roomId) customFilter.roomId = filter.roomId;
    if (filter.reservationId) customFilter._id = filter.reservationId;
    if (filter.userId) customFilter.userId = filter.userId;
    if (!currentUser?.isAdmin && !currentUser?.isStaff && currentUser?._id) {
      customFilter.userId = currentUser._id;
    }

    const data = await res.getModelList(Reservation, customFilter, [
      "userId",
      "roomId",
    ]);

    res.status(200).send({
      error: false,
      data,
    });
  },

  update: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.reservationId || req.params.id;
    const result = await Reservation.updateOne({ _id: id }, req.body, {
      runValidators: true,
    });
    const updatedData = await Reservation.findOne({ _id: id });

    res.status(202).send({
      error: false,
      data: result,
      updatedData,
    });
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.reservationId || req.params.id;
    const result = await Reservation.deleteOne({ _id: id });

    res.status(result.deletedCount ? 204 : 404).send({
      error: !result.deletedCount,
      data: result,
    });
  },
}; */

import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Reservation } from "../models/reservation.model.js";
import { User } from "../models/user.model.js";
import { Room, type IRoom } from "../models/room.model.js";
import { Payment } from "../models/payment.model.js";
import { IdempotencyKey } from "../models/idempotencyKey.model.js";
import { nightCalc } from "../helpers/reservationFunctions.js";
import type { IdempotentRequest } from "../middlewares/idempotency.js";

const HOLD_WINDOW_MS = Number(process.env.RESERVATION_HOLD_MINUTES || 15) * 60 * 1000;
const PAYMENT_CHECK_DELAY_MS = 3 * 60 * 1000;

export const reservationController = {
  list: async (_req: Request, res: Response): Promise<void> => {
    const data = await res.getModelList(Reservation, {}, ["userId", "roomId"]);
    res.status(200).send({
      error: false,
      details: await res.getModelListDetails(Reservation),
      data,
    });
  },

  create: async (req: IdempotentRequest, res: Response): Promise<void> => {
    const { username, guest_number, departure_date, arrival_date, roomNumber } =
      req.body as {
        username: string;
        guest_number?: number;
        departure_date: string;
        arrival_date: string;
        roomNumber: string;
      };

    const arrivalMs = new Date(arrival_date).getTime();
    const departureMs = new Date(departure_date).getTime();
    const nowMs = Date.now();

    if (
      Number.isNaN(arrivalMs) ||
      Number.isNaN(departureMs) ||
      nowMs > arrivalMs ||
      nowMs > departureMs ||
      arrivalMs > departureMs
    ) {
      if (req.idempotencyRecordId) {
        await IdempotencyKey.deleteOne({ _id: req.idempotencyRecordId }).catch(() => {});
      }
      res.errorStatusCode = 400;
      throw new Error("Please enter valid dates");
    }

    const arrivalDate = new Date(arrival_date);
    const departureDate = new Date(departure_date);
    const nights = nightCalc(arrival_date, departure_date);

    if (nights <= 0) {
      if (req.idempotencyRecordId) {
        await IdempotencyKey.deleteOne({ _id: req.idempotencyRecordId }).catch(() => {});
      }
      res.errorStatusCode = 400;
      throw new Error("Stay must be at least 1 night");
    }

    const session = await mongoose.startSession();
    let createdReservationId: mongoose.Types.ObjectId | null = null;
    let targetUserId: mongoose.Types.ObjectId | null = null;
    let createdReservation: unknown;

    try {
      await session.withTransaction(async () => {
        const user = await User.findOne({ username }).session(session);
        if (!user) {
          res.errorStatusCode = 404;
          throw new Error("User not found");
        }

        const roomInfo = await Room.findOne({
          roomNumber: roomNumber as IRoom["roomNumber"],
        }).session(session);
        if (!roomInfo) {
          res.errorStatusCode = 404;
          throw new Error("Room not found");
        }

        const holdCutoff = new Date(Date.now() - HOLD_WINDOW_MS);

        const existingUserReservation = await Reservation.findOne({
          userId: user._id,
          roomId: roomInfo._id,
          arrival_date: { $lte: departureDate },
          departure_date: { $gte: arrivalDate },
          $or: [
            { status: "payment successful" },
            { status: "waiting", createdAt: { $gte: holdCutoff } },
          ],
        })
          .session(session)
          .lean();

        if (existingUserReservation) {
          res.errorStatusCode = 409;
          throw new Error(
            "You have already reserved this room for the requested period"
          );
        }

        const existingReservation = await Reservation.findOne({
          roomId: roomInfo._id,
          arrival_date: { $lte: departureDate },
          departure_date: { $gte: arrivalDate },
          $or: [
            { status: "payment successful" },
            { status: "waiting", createdAt: { $gte: holdCutoff } },
          ],
        })
          .session(session)
          .lean();

        if (existingReservation) {
          res.errorStatusCode = 409;
          throw new Error(
            "This room is already reserved for the requested period"
          );
        }

        const unitPrice = roomInfo.price;
        const totalPrice = nights * unitPrice;

        const createdDocs = await Reservation.create(
          [
            {
              userId: user._id,
              roomId: roomInfo._id,
              arrival_date: arrivalDate,
              departure_date: departureDate,
              guest_number: guest_number ?? 1,
              night: nights,
              price: unitPrice,
              totalPrice,
              status: "waiting",
            },
          ],
          { session }
        );

        createdReservationId = createdDocs[0]._id;
        targetUserId = user._id;
        createdReservation = createdDocs[0];
      });

      const reservationId = createdReservationId!;
      const userId = targetUserId!;

      const timer = setTimeout(async () => {
        try {
          const payment = await Payment.findOne({ userId }).sort({
            createdAt: -1,
          });
          await Reservation.findByIdAndUpdate(
            reservationId,
            {
              status:
                payment && payment.status ? "payment successful" : "not booked",
            },
            { new: true }
          );
        } catch (err) {
          console.error("Reservation payment check error:", err);
        }
      }, PAYMENT_CHECK_DELAY_MS);
      timer.unref();

      res.status(201).send({
        error: false,
        data: createdReservation,
      });
    } catch (err) {
      if (req.idempotencyRecordId) {
        await IdempotencyKey.deleteOne({ _id: req.idempotencyRecordId }).catch(
          () => {}
        );
      }
      if (!res.errorStatusCode) {
        res.errorStatusCode = 500;
      }
      throw err;
    } finally {
      await session.endSession();
    }
  },

  read: async (req: Request, res: Response): Promise<void> => {
    const currentUser = req.user || undefined;
    const filter = (req.query.filter as Record<string, string> | undefined) || {};
    const customFilter: Record<string, unknown> = {};

    if (filter.roomId) customFilter.roomId = filter.roomId;
    if (filter.reservationId) customFilter._id = filter.reservationId;
    if (filter.userId) customFilter.userId = filter.userId;
    if (!currentUser?.isAdmin && !currentUser?.isStaff && currentUser?._id) {
      customFilter.userId = currentUser._id;
    }

    const data = await res.getModelList(Reservation, customFilter, [
      "userId",
      "roomId",
    ]);

    res.status(200).send({
      error: false,
      data,
    });
  },

  update: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.reservationId || req.params.id;
    const result = await Reservation.updateOne({ _id: id }, req.body, {
      runValidators: true,
    });
    const updatedData = await Reservation.findOne({ _id: id });

    res.status(202).send({
      error: false,
      data: result,
      updatedData,
    });
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    const id = req.params.reservationId || req.params.id;
    const result = await Reservation.deleteOne({ _id: id });

    res.status(result.deletedCount ? 204 : 404).send({
      error: !result.deletedCount,
      data: result,
    });
  },
};