
import express from "express";

import {
  createNotification,
  getMyNotifications,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification
} from "../controllers/notification.js";

import {
  authCheck,
  adminCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authCheck);

// Admin สร้างการแจ้งเตือนให้สมาชิก
router.post("/", adminCheck, createNotification);

// ผู้ใช้ดูการแจ้งเตือนของตัวเอง
router.get("/", getMyNotifications);
router.get("/:id", getNotificationById);

// อ่านการแจ้งเตือน
router.put("/read-all", markAllAsRead);
router.put("/:id/read", markAsRead);

// ลบการแจ้งเตือน
router.delete("/:id", deleteNotification);

export default router;
