// routes/employeeMapping.js
const express = require("express");
const router = express.Router();
const EmployeeMapping = require("../models/EmployeeMapping");
const User = require("../models/User");

// Create mapping
router.post("/", async (req, res) => {
  try {
    const { oldEmployeeId, newEmployeeId } = req.body;

    const mapping = new EmployeeMapping({
      oldEmployeeId,
      newEmployee: newEmployeeId,
    });

    await mapping.save();
    res.json(mapping);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update mapping
router.put("/:oldId", async (req, res) => {
  try {
    const { newEmployeeId } = req.body;
    const mapping = await EmployeeMapping.findOneAndUpdate(
      { oldEmployeeId: req.params.oldId },
      { newEmployee: newEmployeeId, updatedAt: Date.now() },
      { new: true }
    ).populate("newEmployee");

    if (!mapping)
      return res.status(404).json({ message: "Mapping not found" });

    res.json(mapping);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get mapping list with pagination & search
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;
    const query = {};

    if (search) {
      query.oldEmployeeId = { $regex: search, $options: "i" };
    }

    const mappings = await EmployeeMapping.find(query)
      .populate("newEmployee")
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await EmployeeMapping.countDocuments(query);

    res.json({
      data: mappings,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single mapping
router.get("/:oldId", async (req, res) => {
  try {
    const mapping = await EmployeeMapping.findOne({
      oldEmployeeId: req.params.oldId,
    }).populate("newEmployee");

    if (!mapping) return res.status(404).json({ message: "Mapping not found" });

    res.json(mapping);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
