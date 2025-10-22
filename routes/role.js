// routes/roles.js
const express = require("express");
const router = express.Router();
const Role = require("../models/Role");
 

// Get all roles with pagination
router.get("/",  async (req, res) => {
  try {
    const { page = 1, limit = 100, search = "", branch, department } = req.query;
    
    let filter = {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ]
    };

    if (branch) {
      filter.branchId = branch;
    }
    if (department) {
      filter.departmentId = department;
    }

    const roles = await Role.find(filter)
      .populate("branchId", "name code")
      .populate("departmentId", "name code")
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Role.countDocuments(filter);

    res.json({
      roles,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all roles without pagination (for dropdowns)
router.get("/all",  async (req, res) => {
  try {
    const roles = await Role.find({})
      .populate("branchId", "name code")
      .populate("departmentId", "name code")
      .sort({ name: 1 })
      .select("name description branchId departmentId _id");
    
    res.json(roles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;