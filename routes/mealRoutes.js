
import express from "express";

import {
  createMeal,
  getMeals,
  getMealById,
  updateMeal,
  deleteMeal,
  getTodayCalories
} from "../controllers/meal.js";

import { authCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

// ทุก API ต้อง Login ก่อน
router.use(authCheck);

// เพิ่มรายการอาหาร
router.post("/", createMeal);

// ดึงรายการอาหารทั้งหมด
router.get("/", getMeals);

// สรุปแคลอรี่วันนี้
router.get("/today/summary", getTodayCalories);

// ดึงรายการอาหารตาม ID
router.get("/:id", getMealById);

// แก้ไขรายการอาหาร
router.put("/:id", updateMeal);

// ลบรายการอาหาร
router.delete("/:id", deleteMeal);

export default router;
