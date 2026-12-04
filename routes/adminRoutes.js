
import express from "express";

import {
  createAdmin,
  getAdmins,
  getAdminById,
  deleteAdmin
} from "../controllers/admin.js";

import {
  authCheck,
  adminCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ทุก Route ต้องเข้าสู่ระบบและเป็น Admin
router.use(authCheck, adminCheck);

router.post("/", createAdmin);
router.get("/", getAdmins);
router.get("/:id", getAdminById);
router.delete("/:id", deleteAdmin);

export default router;
