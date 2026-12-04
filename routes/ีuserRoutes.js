
import express from "express";

import {
  getUsers,
  getUserById,
  getUserProfile,
  updateUser,
  deleteUser
} from "../controllers/user.js";

import {
  authCheck,
  adminCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile/me", authCheck, getUserProfile);

router.get("/", authCheck, adminCheck, getUsers);

router.get("/:id", authCheck, adminCheck, getUserById);

router.put("/:id", authCheck, adminCheck, updateUser);

router.delete("/:id", authCheck, adminCheck, deleteUser);

export default router;
