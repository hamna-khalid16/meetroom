import express from "express";
import Resource from "../models/Resource.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  const filter = req.query.type ? { type: req.query.type } : {};
  res.json(await Resource.find(filter).sort({ name: 1 }));
});

router.post("/", protect, adminOnly, async (req, res) => {
  const { name, type, capacity } = req.body;
  if (!name || !["room", "desk"].includes(type)) {
    return res.status(400).json({ message: "Name and valid type (room/desk) required" });
  }
  const resource = await Resource.create({ name, type, capacity: capacity || 1 });
  res.status(201).json(resource);
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  res.json(resource);
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  const resource = await Resource.findByIdAndDelete(req.params.id);
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  res.json({ message: "Resource deleted" });
});

export default router;
