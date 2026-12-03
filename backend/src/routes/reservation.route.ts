import { Router } from "express";
import { reservationController } from "../controllers/reservation.controller.js";
import { permissions } from "../middlewares/permissions.js";

const router = Router();

router
  .route("/")
  .get(reservationController.list)
  .post(reservationController.create);

router
  .route("/:reservationId")
  .get(permissions.isLogin, reservationController.read)
  .put(permissions.isAdmin, reservationController.update)
  .patch(permissions.isAdmin, reservationController.update)
  .delete(permissions.isAdmin, reservationController.delete);

export default router;