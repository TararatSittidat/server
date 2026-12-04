
import express from "express";

import {
  createProduct,
  getProducts,
  getMyProducts,
  getProductById,
  updateProduct,
  deleteProduct
} from "../controllers/product.js";

import {
  authCheck,
  sellerCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ดูสินค้าทั้งหมดได้โดยไม่ต้อง Login
router.get("/", getProducts);

// ดูสินค้าของร้านตัวเอง
// ต้องวางก่อน /:id
router.get("/mine", authCheck, sellerCheck, getMyProducts);

// เพิ่มสินค้า
router.post("/", authCheck, sellerCheck, createProduct);

// ดูรายละเอียดสินค้าตาม ID
router.get("/:id", getProductById);

// แก้ไขสินค้า
router.put("/:id", authCheck, sellerCheck, updateProduct);

// ลบสินค้า
router.delete("/:id", authCheck, sellerCheck, deleteProduct);

export default router;
