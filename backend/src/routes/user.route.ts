import { Router } from "express";
import { userController } from "../controllers/user.controller.js";

const router = Router();

router.route("/").get(userController.list).post(userController.create);

router
  .route("/:userId")
  .get(userController.read)
  .put(userController.update)
  .patch(userController.update)
  .delete(userController.delete);

export default router;