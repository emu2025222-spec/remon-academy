import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth";

import {
  getSmsHistory,
  sendPaymentConfirmation,
} from "../controllers/sms.controller";

import {
  sendCampaignSms,
  getCampaignHistory,
} from "../controllers/smsCenter.controller";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/history", getSmsHistory);
router.post("/payment-confirmation", sendPaymentConfirmation);

router.post("/campaign", sendCampaignSms);
router.get("/campaign/history", getCampaignHistory);

export default router;