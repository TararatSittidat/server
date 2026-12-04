
import express from "express";

import {
  createAnalysis,
  getAnalyses,
  getAnalysisById,
  deleteAnalysis
} from "../controllers/aiAnalysis.js";

import { authCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

// ทุก API ต้องเข้าสู่ระบบก่อน
router.use(authCheck);

// เพิ่มผลการวิเคราะห์
router.post("/", createAnalysis);

// ดูประวัติการวิเคราะห์ทั้งหมด
router.get("/", getAnalyses);

// ดูผลการวิเคราะห์ตาม ID
router.get("/:id", getAnalysisById);

// ลบประวัติการวิเคราะห์
router.delete("/:id", deleteAnalysis);

export default router;
