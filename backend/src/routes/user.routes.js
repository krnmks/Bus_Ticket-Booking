import express from "express";
import {
  getProfile,
  updateProfile,
  getMyTripBookings,
} from "../controllers/user.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleCheck } from "../middlewares/roleCheck.middleware.js";

const router = express.Router();

router.get("/me", authMiddleware, getProfile);

router.put("/me", authMiddleware, updateProfile);

router.get("/", authMiddleware, roleCheck("organizer"), getMyTripBookings);

export default router;
