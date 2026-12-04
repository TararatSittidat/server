
import express from "express";

import {
  createSelfcare,
  getSelfcares,
  getSelfcareById,
  updateSelfcare,
  deleteSelfcare,
  getSelfcareSummary
} from "../controllers/selfcare.js";

import { authCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authCheck);

// เพิ่มกิจกรรม
router.post("/", createSelfcare);

// ดึงกิจกรรมทั้งหมด
router.get("/", getSelfcares);

// สรุปกิจกรรมตามสถานะ
router.get("/summary", getSelfcareSummary);

// ดึงกิจกรรมตาม ID
router.get("/:id", getSelfcareById);

// แก้ไขกิจกรรม
router.put("/:id", updateSelfcare);

// ลบกิจกรรม
router.delete("/:id", deleteSelfcare);

export default router;
