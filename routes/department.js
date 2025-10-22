// routes/departments.js
const express = require("express");
const router = express.Router();
const Department = require("../models/Department");
 

// Get all departments with pagination
router.get("/",  async (req, res) => {
  try {
    const { page = 1, limit = 100, search = "", branch } = req.query;
    
    let filter = {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } }
      ]
    };

    if (branch) {
      filter.branch = branch;
    }

    const departments = await Department.find(filter)
      .populate("branch", "name code")
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Department.countDocuments(filter);

    res.json({
      departments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all departments without pagination (for dropdowns)
router.get("/all",  async (req, res) => {
  try {
    const departments = await Department.find({})
      .populate("branch", "name code")
      .sort({ name: 1 })
      .select("name code branch _id");
    
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;