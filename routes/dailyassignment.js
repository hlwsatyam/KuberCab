// routes/api.js
const express = require("express");
const router = express.Router();
const dailyAssignmentController = require("../controllers/dailyAssignmentController.js");

 

// Get today's assignment for a store
router.get("/:storeId/today", dailyAssignmentController.getTodayAssignment);

// Upsert today's assignment
router.post("/:storeId", dailyAssignmentController.upsertTodayAssignment);

module.exports = router;
