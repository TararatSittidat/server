
import express from "express";

import {
  createCart,
  getMyCart,
  clearCart
} from "../controllers/cart.js";

import { authCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

// ทุก API ต้องเข้าสู่ระบบก่อน
router.use(authCheck);

// สร้างตะกร้าสินค้า
router.post("/", createCart);

// ดูตะกร้าสินค้าของตัวเอง
router.get("/", getMyCart);

// ล้างตะกร้าสินค้า
router.delete("/clear", clearCart);

export default router;
