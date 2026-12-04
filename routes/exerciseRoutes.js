
import express from "express";

import {
  createExercise,
  getExercises,
  getExerciseById,
  updateExercise,
  deleteExercise,
  getTodayExerciseSummary
} from "../controllers/exercise.js";

import { authCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authCheck);

// เพิ่มรายการออกกำลังกาย
router.post("/", createExercise);

// ดึงประวัติทั้งหมด
router.get("/", getExercises);

// สรุปการออกกำลังกายวันนี้
router.get("/today/summary", getTodayExerciseSummary);

// ดึงข้อมูลตาม ID
router.get("/:id", getExerciseById);

// แก้ไขข้อมูล
router.put("/:id", updateExercise);

// ลบข้อมูล
router.delete("/:id", deleteExercise);

export default router;
