import type { Request, Response } from "express";
import mongoose from "mongoose";
import Stripe from "stripe";
import { Payment } from "../models/payment.model.js";
import { Reservation } from "../models/reservation.model.js";
import { IdempotencyKey } from "../models/idempotencyKey.model.js";
import type { IdempotentRequest } from "../middlewares/idempotency.js";

type CurrencyCode = "usd" | "eur" | "gbp" | "try" | "aud";

const HOLD_MINUTES = Number(process.env.RESERVATION_HOLD_MINUTES || 15);

const getStripeClient = (): Stripe => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  return new Stripe(secretKey);
};

export const paymentController = {
  paymentInfo: async (req: IdempotentRequest, res: Response): Promise<void> => {
    const { amount, currency, reservationId } = req.body as {
      amount?: number;
      currency?: CurrencyCode;
      reservationId?: string;
    };

    const currentUser = req.user || undefined;
    const userId = currentUser?._id;
    const idempotencyKey = req.header("Idempotency-Key")?.trim();

    if (!amount || amount <= 0 || !currency) {
      if (req.idempotencyRecordId) {
        await IdempotencyKey.deleteOne({ _id: req.idempotencyRecordId });
      }
      res.status(400).send({
        error: true,
        message: "Positive amount and currency are required.",
      });
      return;
    }

    try {
      let resolvedAmount = amount;

      if (reservationId) {
        const reservation = await Reservation.findById(reservationId);
        if (!reservation) {
          res.status(404).send({
            error: true,
            message: "Reservation not found.",
          });
          return;
        }

        if (userId && String(reservation.userId) !== String(userId)) {
          res.status(403).send({
            error: true,
            message: "Not authorized to pay for this reservation.",
          });
          return;
        }

        if (reservation.status === "payment successful") {
          res.status(409).send({
            error: true,
            message: "Reservation is already paid.",
          });
          return;
        }

        const holdCutoff = Date.now() - HOLD_MINUTES * 60 * 1000;
        const createdAtMs = reservation.createdAt
          ? new Date(reservation.createdAt).getTime()
          : Date.now();

        if (reservation.status === "waiting" && createdAtMs < holdCutoff) {
          res.status(410).send({
            error: true,
            message: "Reservation hold expired. Please book again.",
          });
          return;
        }

        const authoritativeTotal = Number(
          reservation.totalPrice ?? reservation.price ?? amount
        );
        resolvedAmount = Math.round(authoritativeTotal * 100);
      }

      const stripe = getStripeClient();
      const paymentIntent = await stripe.paymentIntents.create(
        {
          amount: resolvedAmount,
          currency,
          automatic_payment_methods: { enabled: true },
          metadata: {
            ...(reservationId ? { reservationId } : {}),
            ...(userId ? { userId: String(userId) } : {}),
          },
        },
        idempotencyKey ? { idempotencyKey } : undefined
      );

      const existingPayment = await Payment.findOne({
        paymentIntentId: paymentIntent.id,
      });

      if (!existingPayment) {
        const payment = new Payment({
          amount: resolvedAmount,
          currency,
          userId: userId
            ? new mongoose.Types.ObjectId(String(userId))
            : undefined,
          paymentIntentId: paymentIntent.id,
          status: true,
        });
        await payment.save();
      }

      res.status(200).send({
        error: false,
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      });
    } catch (err) {
      if (req.idempotencyRecordId) {
        await IdempotencyKey.deleteOne({ _id: req.idempotencyRecordId }).catch(
          () => {}
        );
      }
      const message =
        err instanceof Error ? err.message : "Payment initialization failed.";
      res.status(500).send({ error: true, message });
    }
  },

  confirmPayment: async (req: Request, res: Response): Promise<void> => {
    const { userId, reservationId, paymentIntentId } = req.body as {
      userId: string;
      reservationId: string;
      paymentIntentId?: string;
    };

    const reservation = await Reservation.findOne({
      _id: reservationId,
      userId,
    });

    if (!reservation) {
      res.status(404).send({
        error: true,
        message: "Reservation not found",
      });
      return;
    }

    if (reservation.status === "payment successful") {
      res.status(200).send({
        error: false,
        message: "Payment already confirmed",
      });
      return;
    }

    if (paymentIntentId) {
      const stripe = getStripeClient();
      const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
      if (intent.status !== "succeeded") {
        res.status(409).send({
          error: true,
          message: `Payment intent status is ${intent.status}, not succeeded.`,
        });
        return;
      }
    }

    await Reservation.updateOne(
      { _id: reservation._id },
      { status: "payment successful" }
    );

    res.status(200).send({
      error: false,
      message: "Payment confirmed, reservation successful",
    });
  },
};