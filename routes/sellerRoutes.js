
import express from "express";

import {
  createSeller,
  getMySeller,
  updateSeller,
  getSellers
} from "../controllers/seller.js";

import {
  authCheck,
  adminCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ต้องเข้าสู่ระบบก่อนทุก API
router.use(authCheck);

// สมัครเป็นผู้ขาย
router.post("/", createSeller);

// Admin ดูผู้ขายทั้งหมด
router.get("/", adminCheck, getSellers);

// ดูร้านค้าของตัวเอง
router.get("/me", getMySeller);

// แก้ไขร้านค้าของตัวเอง
router.put("/me", updateSeller);

export default router;
