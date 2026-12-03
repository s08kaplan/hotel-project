import type { Request, Response } from "express";
import { Room, type IRating } from "../models/room.model.js";

export const roomController = {
  list: async (_req: Request, res: Response): Promise<void> => {
    const data = await res.getModelList(Room);
    res.status(200).send({
      error: false,
      details: await res.getModelListDetails(Room),
      data,
    });
  },

  create: async (req: Request, res: Response): Promise<void> => {
    const data = await Room.create(req.body);
    res.status(201).send({
      error: false,
      body: req.body,
      data,
    });
  },

  read: async (req: Request, res: Response): Promise<void> => {
    const data = await Room.findOne({ _id: req.params.roomId });
    res.status(200).send({
      error: false,
      data,
    });
  },

  update: async (req: Request, res: Response): Promise<void> => {
    if (req.body?.ratings) {
      const { value, userId } = req.body.ratings as {
        value: IRating["value"];
        userId: string;
      };
      const room = await Room.findOne({ _id: req.params.roomId });
      if (!room) {
        res.errorStatusCode = 404;
        throw new Error("Room not found");
      }
      room.ratings.push({ value, userId });
      room.averageRating = room.calculateAverageRating();
      const data = await room.save();
      res.status(202).send({
        error: false,
        data,
      });
      return;
    }

    await Room.updateOne({ _id: req.params.roomId }, req.body, {
      runValidators: true,
    });
    const data = await Room.findOne({ _id: req.params.roomId });

    res.status(202).send({
      error: false,
      data,
    });
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    const result = await Room.deleteOne({ _id: req.params.roomId });
    res.sendStatus(result.deletedCount >= 1 ? 204 : 404);
  },
};