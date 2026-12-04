
import express from "express";

import {
  addToCart,
  getCartDetails,
  updateCartDetail,
  removeFromCart
} from "../controllers/cartDetail.js";

import { authCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

// ทุก API ต้อง Login ก่อน
router.use(authCheck);

// เพิ่มสินค้าลงตะกร้า
router.post("/", addToCart);

// ดูสินค้าในตะกร้า
router.get("/", getCartDetails);

// แก้ไขจำนวนสินค้า
router.put("/:id", updateCartDetail);

// ลบสินค้าออกจากตะกร้า
router.delete("/:id", removeFromCart);

export default router;
