import { Router } from "express";
import { uploadMiddleware } from "../middlewares/upload.js";
import { uploadController } from "../controllers/upload.controller.js";
import { permissions } from "../middlewares/permissions.js";

const router = Router();

router
  .route("/")
  .get(uploadController.list)
  .post(permissions.isLogin, uploadMiddleware.multiple, uploadController.create);

router
  .route("/:uploadId")
  .get(uploadController.read)
  .put(permissions.isLogin, uploadController.update)
  .patch(permissions.isLogin, uploadController.update)
  .delete(permissions.isAdmin, uploadController.delete);

export default router;