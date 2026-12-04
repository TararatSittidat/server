
import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus
} from "../controllers/order.js";

import {
  authCheck,
  adminCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ทุก Route ต้องเข้าสู่ระบบก่อน
router.use(authCheck);

// คำสั่งซื้อของสมาชิก
router.post("/", createOrder);
router.get("/", getMyOrders);
router.put("/:id/cancel", cancelOrder);

// Admin
router.get("/admin/all", adminCheck, getAllOrders);
router.patch("/admin/:id/status", adminCheck, updateOrderStatus);

// ดูคำสั่งซื้อรายการเดียว
router.get("/:id", getOrderById);

export default router;
