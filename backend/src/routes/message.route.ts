import { Router } from "express";
import { messageController } from "../controllers/message.controller.js";
import { permissions } from "../middlewares/permissions.js";

const router = Router();

router
  .route("/")
  .get(permissions.isStaff, messageController.list)
  .post(messageController.create);

router.route("/count").get(permissions.isStaff, messageController.count);

router
  .route("/unread")
  .get(permissions.isStaff, messageController.unReadList)
  .post(permissions.isStaff, messageController.unReadPost);

router.route("/recent").get(permissions.isStaff, messageController.recent);

router
  .route("/:messageId")
  .get(permissions.isStaff, messageController.read)
  .put(permissions.isAdmin, messageController.update)
  .patch(permissions.isAdmin, messageController.update)
  .delete(permissions.isAdmin, messageController.delete);

export default router;