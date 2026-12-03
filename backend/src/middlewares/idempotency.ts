import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type mongoose from "mongoose";
import { IdempotencyKey } from "../models/idempotencyKey.model.js";

export interface IdempotentRequest extends Request {
  idempotencyRecordId?: mongoose.Types.ObjectId;
}

function hashPayload(body: unknown): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(body ?? {}))
    .digest("hex");
}

export function requireIdempotency(ttlSeconds = 86400) {
  return async (
    req: IdempotentRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const key = req.header("Idempotency-Key")?.trim();
    if (!key || key.length < 8 || key.length > 128) {
      res.status(400).json({
        error: true,
        message: "A valid Idempotency-Key header (8-128 chars) is required.",
      });
      return;
    }

    const currentUser = req.user || undefined;
    const userId = currentUser?._id;
    if (!userId) {
      res.status(401).json({ error: true, message: "Unauthorized" });
      return;
    }

    const requestHash = hashPayload(req.body);
    const filter = {
      key,
      userId,
      method: req.method,
      path: `${req.baseUrl}${req.path}`,
    };

    const existing = await IdempotencyKey.findOne(filter);
    if (existing) {
      if (existing.requestHash !== requestHash) {
        res.status(409).json({
          error: true,
          message: "Idempotency-Key was already used with a different payload.",
        });
        return;
      }
      if (existing.status === "processing") {
        res.status(409).json({
          error: true,
          message: "A request with this Idempotency-Key is already in progress.",
        });
        return;
      }
      res.status(existing.responseStatus ?? 200).json(existing.responseBody);
      return;
    }

    const record = await IdempotencyKey.create({
      ...filter,
      requestHash,
      status: "processing",
      expiresAt: new Date(Date.now() + ttlSeconds * 1000),
    });

    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      void IdempotencyKey.updateOne(
        { _id: record._id },
        {
          $set: {
            status: "completed",
            responseStatus: res.statusCode,
            responseBody: body,
          },
        }
      );
      return originalJson(body);
    }) as Response["json"];

    req.idempotencyRecordId = record._id;
    next();
  };
}