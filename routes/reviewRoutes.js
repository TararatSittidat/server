
import express from "express";

import {
  createReview,
  getReviews,
  getMyReviews,
  updateReview,
  deleteReview
} from "../controllers/review.js";

import { authCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

// ดูรีวิวสินค้า (ไม่ต้อง Login)
router.get("/product/:productID", getReviews);

// Route ที่ต้อง Login
router.use(authCheck);

router.post("/", createReview);
router.get("/my", getMyReviews);
router.put("/:id", updateReview);
router.delete("/:id", deleteReview);

export default router;
