
import express from "express";

import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
} from "../controllers/category.js";

import {
  authCheck,
  adminCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ดูหมวดหมู่สินค้าได้โดยไม่ต้องเข้าสู่ระบบ
router.get("/", getCategories);
router.get("/:id", getCategoryById);

// เฉพาะ Admin จัดการหมวดหมู่ได้
router.post("/", authCheck, adminCheck, createCategory);
router.put("/:id", authCheck, adminCheck, updateCategory);
router.delete("/:id", authCheck, adminCheck, deleteCategory);

export default router;
