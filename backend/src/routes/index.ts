import { Router } from "express";
import authRoutes from "./auth.route.js";
import userRoutes from "./user.route.js";
import reservationRoutes from "./reservation.route.js";
import roomRoutes from "./room.route.js";
import messageRoutes from "./message.route.js";
import paymentRoutes from "./payment.route.js";
import uploadRoutes from "./upload.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/reservations", reservationRoutes);
router.use("/rooms", roomRoutes);
router.use("/messages", messageRoutes);
router.use("/payments", paymentRoutes);
router.use("/uploads", uploadRoutes);

export default router;