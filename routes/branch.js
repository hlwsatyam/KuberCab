// routes/branches.js
const express = require("express");
const router = express.Router();
const Branch = require("../models/Branch");


// Get all branches with pagination
router.get("/",  async (req, res) => {
  try {
    const { page = 1, limit = 100, search = "" } = req.query;
    
    const filter = {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } }
      ]
    };

    const branches = await Branch.find(filter)
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Branch.countDocuments(filter);

    res.json({
      branches,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all branches without pagination (for dropdowns)
router.get("/all",  async (req, res) => {
  try {
    const branches = await Branch.find({})
      .sort({ name: 1 })
      .select("name code _id");
    
    res.json(branches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;