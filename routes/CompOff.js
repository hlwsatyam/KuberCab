// routes/compOff.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const CompOff = require("../models/CompOff"); 


router.get("/merge", async (req, res) => {
  try {

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
});

module.exports = router;
