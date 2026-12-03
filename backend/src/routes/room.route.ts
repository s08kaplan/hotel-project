import { Router } from "express";
import { roomController } from "../controllers/room.controller.js";
import { permissions } from "../middlewares/permissions.js";

const router = Router();

router
  .route("/")
  .get(roomController.list)
  .post(permissions.isStaff, roomController.create);

router
  .route("/:roomId")
  .get(roomController.read)
  .put(roomController.update)
  .patch(roomController.update)
  .delete(permissions.isAdmin, roomController.delete);

export default router;