import express from "express";
import Booking from "../models/Booking.js";
import Resource from "../models/Resource.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Create booking with double-booking prevention
router.post("/", protect, async (req, res) => {
  const { resourceId, date, startTime, endTime } = req.body;
  const start = Number(startTime);
  const end = Number(endTime);

  if (!resourceId || !date || Number.isNaN(start) || Number.isNaN(end)) {
    return res.status(400).json({ message: "Resource, date, start and end time are required" });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ message: "Date must be in YYYY-MM-DD format" });
  }
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 9 || end > 18 || start >= end) {
    return res.status(400).json({ message: "Time must be between 9 and 18, and start must be before end" });
  }
  if (date < new Date().toISOString().slice(0, 10)) {
    return res.status(400).json({ message: "Cannot book a past date" });
  }

  const resource = await Resource.findById(resourceId);
  if (!resource) return res.status(404).json({ message: "Resource not found" });

  // Overlap check: existing.start < new.end AND existing.end > new.start
  const clash = await Booking.findOne({
    resource: resourceId,
    date,
    status: "active",
    startTime: { $lt: end },
    endTime: { $gt: start },
  });
  if (clash) {
    return res.status(409).json({ message: "This time slot is already booked" });
  }

  const booking = await Booking.create({
    user: req.user._id,
    resource: resourceId,
    date,
    startTime: start,
    endTime: end,
  });
  res.status(201).json(booking);
});

// Logged-in user's own bookings
router.get("/my", protect, async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("resource", "name type")
    .sort({ date: -1, startTime: 1 });
  res.json(bookings);
});

// Booked slots of one resource on one date (for the availability grid)
router.get("/availability", protect, async (req, res) => {
  const { resourceId, date } = req.query;
  if (!resourceId || !date) {
    return res.status(400).json({ message: "resourceId and date are required" });
  }
  const booked = await Booking.find({ resource: resourceId, date, status: "active" })
    .select("startTime endTime");
  res.json(booked);
});

// Admin: all bookings
router.get("/", protect, adminOnly, async (req, res) => {
  const bookings = await Booking.find()
    .populate("user", "name email")
    .populate("resource", "name type")
    .sort({ date: -1, startTime: 1 });
  res.json(bookings);
});

// Cancel booking (owner or admin)
router.patch("/:id/cancel", protect, async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  const isOwner = booking.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not allowed" });
  }
  booking.status = "cancelled";
  await booking.save();
  res.json(booking);
});

export default router;
