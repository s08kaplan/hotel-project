import { Router } from "express";
import { paymentController } from "../controllers/payment.controller.js";

const router = Router();

router.post("/create", paymentController.paymentInfo);
router.post("/confirm", paymentController.confirmPayment);

export default router;