import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth";

import {
  getSmsHistory,
  sendPaymentConfirmation,
} from "../controllers/sms.controller";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/history", getSmsHistory);
router.post("/payment-confirmation", sendPaymentConfirmation);

export default router;