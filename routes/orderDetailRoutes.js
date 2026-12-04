
import express from "express";

import {
  getOrderDetails,
  getAllOrderDetails
} from "../controllers/orderDetail.js";

import {
  authCheck,
  adminCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authCheck);

// ผู้ใช้ดูรายละเอียดคำสั่งซื้อของตัวเอง
router.get("/my/:orderID", getOrderDetails);

// Admin ดูรายละเอียดคำสั่งซื้อ
router.get("/admin/:orderID", adminCheck, getAllOrderDetails);

export default router;
