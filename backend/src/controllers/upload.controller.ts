import fs from "node:fs/promises";
import path from "node:path";
import type { Request, Response } from "express";
import { Upload } from "../models/upload.model.js";

export const uploadController = {
  list: async (_req: Request, res: Response): Promise<void> => {
    const data = await res.getModelList(Upload);
    res.status(200).send({
      error: false,
      details: await res.getModelListDetails(Upload),
      data,
    });
  },

  create: async (req: Request, res: Response): Promise<void> => {
    const files = req.files as Express.Multer.File[] | undefined;
    const type = typeof req.body?.type === "string" ? req.body.type : undefined;

    if (!files || files.length === 0) {
      res.status(400).send({
        error: true,
        message: "No Files uploaded.",
      });
      return;
    }

    const fileData = files.map((file) => ({
      filename: file.filename,
      path: file.path,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      type,
    }));

    const newFiles = await Upload.insertMany(fileData);

    res.status(200).send({
      message: "Files Uploaded successfully",
      files: newFiles,
    });
  },

  read: async (req: Request, res: Response): Promise<void> => {
    const data = await Upload.findOne({ _id: req.params.uploadId });
    res.status(200).send({ error: false, data });
  },

  update: async (req: Request, res: Response): Promise<void> => {
    const data = await Upload.updateOne(
      { _id: req.params.uploadId },
      req.body,
      { runValidators: true }
    );
    res.status(202).send({
      error: false,
      data,
      new: await Upload.findOne({ _id: req.params.uploadId }),
    });
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    const upload = await Upload.findById(req.params.uploadId);
    if (!upload) {
      res.status(404).send({
        error: true,
        message: "Upload not found",
      });
      return;
    }

    const deleted = await Upload.deleteOne({ _id: req.params.uploadId });
    if (!deleted.deletedCount || !upload.path) {
      res.status(404).send({
        error: true,
        message: "Error deleting document from database",
      });
      return;
    }

    const baseDir = path.resolve(import.meta.dirname, "../..");
    const filepath = path.join(baseDir, upload.path);

    try {
      await fs.access(filepath);
      await fs.unlink(filepath);
      res.status(204).send({ error: false });
    } catch {
      res.status(404).send({
        error: true,
        message: "File not found on server",
      });
    }
  },
};