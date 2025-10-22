const mongoose = require("mongoose");

const dailyStoreConnectionSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  store: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
  pharmacist1: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  pharmacist2: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  storeInCharge: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true });

// Ensure only one record per store per date
dailyStoreConnectionSchema.index({ store: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("DailyStoreEmpConnection", dailyStoreConnectionSchema);
