// controllers/dailyAssignmentController.js
const mongoose = require("mongoose");
const dayjs = require("dayjs");

const DailyStoreEmpConnection = require("../models/StoreEmployeeDailyConnection");

// Helper: normalize date to start of day (00:00:00)
function normalizeDateToStart(date = new Date()) {
  const d = dayjs(date).startOf("day").toDate();
  return d;
}



/**
 * GET /api/v1/daily-assignment/:storeId/today
 * Returns today's assignment or null
 */
exports.getTodayAssignment = async (req, res) => {
  try {
    const { storeId } = req.params;
    const date = normalizeDateToStart(); // today

    const doc = await DailyStoreEmpConnection.findOne({
      store: new mongoose.Types.ObjectId(storeId),
      date: date,
    })
  .populate([
        {
          path: "pharmacist1 pharmacist2 storeInCharge",
          select: "_id firstName lastName  EmployeeId email",
          populate: {
            path: "EmployeeId",  
            model: "EmployeeId",  
            select: "employeeId",  
          },
        },
      ])
      .lean();
     
console.log(doc)
    return res.json({ assignment: doc || null });
  } catch (err) {
    console.error("getTodayAssignment error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * POST /api/v1/daily-assignment/:storeId
 * body: { pharmacist1, pharmacist2, storeInCharge, date? }
 * Upserts today's assignment (date optional; defaults to today)
 */
exports.upsertTodayAssignment = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { pharmacist1 = null, pharmacist2 = null, storeInCharge = null, date } = req.body;

    const normalizedDate = date ? normalizeDateToStart(date) : normalizeDateToStart();

    // Build update doc
    const update = {
      store: new mongoose.Types.ObjectId(storeId),
      date: normalizedDate,
      pharmacist1: pharmacist1 ? new mongoose.Types.ObjectId(pharmacist1) : null,
      pharmacist2: pharmacist2 ? new mongoose.Types.ObjectId(pharmacist2) : null,
      storeInCharge: storeInCharge ? new mongoose.Types.ObjectId(storeInCharge) : null,
    };

    // Upsert (insert if not exists)
    const updatedDoc = await DailyStoreEmpConnection.findOneAndUpdate(
      { store: update.store, date: update.date },
      { $set: update },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate("pharmacist1 pharmacist2 storeInCharge", "_id firstName lastName profilePicture EmployeeId email");

    return res.json({ assignment: updatedDoc });
  } catch (err) {
    // Handle uniqueness violations, etc.
    console.error("upsertTodayAssignment error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
