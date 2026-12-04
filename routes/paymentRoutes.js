
import express from "express";

import {
  createPayment,
  getMyPayments,
  getPaymentByOrderId,
  getAllPayments,
  updatePaymentStatus
} from "../controllers/payment.js";

import {
  authCheck,
  adminCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authCheck);

// ผู้ใช้
router.post("/", createPayment);
router.get("/my", getMyPayments);
router.get("/my/:orderID", getPaymentByOrderId);

// Admin
router.get("/admin/all", adminCheck, getAllPayments);
router.patch("/admin/:id/status", adminCheck, updatePaymentStatus);

export default router;
