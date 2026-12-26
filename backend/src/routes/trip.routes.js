import express from "express";
import {
  createTrip,
  getTripById,
  getAllTrips,
  getOrganiserTrips,
} from "../controllers/trip.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleCheck } from "../middlewares/roleCheck.middleware.js";

const router = express.Router();

router.post("/", authMiddleware, roleCheck("organizer"), createTrip);
router.get(
  "/organizer",
  authMiddleware,
  roleCheck("organizer"),
  getOrganiserTrips
);
router.get("/", authMiddleware, getAllTrips);
router.get("/:id", authMiddleware, getTripById);

export default router;
