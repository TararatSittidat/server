
import express from "express";

import {
  register,
  login,
  currentUser,
  currentAdmin,
  currentSeller,
  logout,
  forgotPassword,
  resetPassword
} from "../controllers/auth.js";

import {
  authCheck,
  adminCheck,
  sellerCheck
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.get("/current-user", authCheck, currentUser);

router.get("/current-admin", authCheck, adminCheck, currentAdmin);

router.get("/current-seller", authCheck, sellerCheck, currentSeller);

router.post("/logout", authCheck, logout);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
