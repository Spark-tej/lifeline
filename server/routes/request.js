import express from "express";
import BloodRequest from "../models/BloodRequest.js";
import { verifyToken } from "./auth.js";

const router = express.Router();

// @route  POST /api/requests  (create a new blood request)
router.post("/", verifyToken, async (req, res) => {
  try {
    const { patientName, bloodGroup, unitsNeeded, hospital, city, contactNumber, notes } = req.body;

    const newRequest = await BloodRequest.create({
      requester: req.userId,
      patientName,
      bloodGroup,
      unitsNeeded,
      hospital,
      city,
      contactNumber,
      notes,
    });

    res.status(201).json(newRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/requests  (view all requests, newest first)
router.get("/", async (req, res) => {
  try {
    const requests = await BloodRequest.find()
      .populate("requester", "name phone")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/requests/mine  (view logged-in user's own requests)
router.get("/mine", verifyToken, async (req, res) => {
  try {
    const requests = await BloodRequest.find({ requester: req.userId }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  PATCH /api/requests/:id  (update status, e.g. mark fulfilled)
router.patch("/:id", verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await BloodRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  DELETE /api/requests/:id
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    await BloodRequest.findByIdAndDelete(req.params.id);
    res.json({ message: "Request deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
