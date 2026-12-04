
import express from "express";

import {
  createHealthProfile,
  getHealthProfile,
  updateHealthProfile,
  deleteHealthProfile
} from "../controllers/health.js";

import { authCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authCheck, createHealthProfile);

router.get("/", authCheck, getHealthProfile);

router.put("/", authCheck, updateHealthProfile);

router.delete("/", authCheck, deleteHealthProfile);

export default router;
