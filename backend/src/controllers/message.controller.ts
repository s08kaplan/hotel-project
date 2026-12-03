import type { Request, Response } from "express";
import { Message } from "../models/message.model.js";

export const messageController = {
  list: async (_req: Request, res: Response): Promise<void> => {
    const data = await Message.find().populate("userId");
    res.status(200).send({ error: false, data });
  },

  create: async (req: Request, res: Response): Promise<void> => {
    const data = await Message.create(req.body);
    res.status(201).send({ error: false, data });
  },

  read: async (req: Request, res: Response): Promise<void> => {
    const data = await Message.findOne({ _id: req.params.messageId });
    res.status(200).send({ error: false, data });
  },

  update: async (req: Request, res: Response): Promise<void> => {
    await Message.updateOne({ _id: req.params.messageId }, req.body, {
      runValidators: true,
    });
    const data = await Message.findOne({ _id: req.params.messageId });
    res.status(202).send({ error: false, data });
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    await Message.deleteOne({ _id: req.params.messageId });
    res.status(200).send({
      error: false,
      message: "Requested Message deleted successfully",
    });
  },

  count: async (_req: Request, res: Response): Promise<void> => {
    const data = await Message.countDocuments();
    res.status(200).send({ error: false, data });
  },

  unReadList: async (_req: Request, res: Response): Promise<void> => {
    const data = await Message.countDocuments({ isRead: false });
    res.status(200).send({ error: false, data });
  },

  unReadPost: async (req: Request, res: Response): Promise<void> => {
    const { messageIds } = req.body as { messageIds: string[] };
    const statusMessages = await Message.find({ _id: { $in: messageIds } });

    const bulkOperations = statusMessages.map((msg) => ({
      updateOne: {
        filter: { _id: msg._id },
        update: { $set: { isRead: !msg.isRead } },
      },
    }));

    const data = await Message.bulkWrite(bulkOperations);
    res.status(200).send({ error: false, data });
  },

  recent: async (_req: Request, res: Response): Promise<void> => {
    const data = await Message.find().sort({ createdAt: -1 }).limit(5);
    res.status(200).send({ error: false, data });
  },
};