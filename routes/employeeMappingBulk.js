// routes/employeeMappingBulk.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");

const User = require("../models/User");
const Attendance = require("../models/Attendance");
const { default: mongoose } = require("mongoose");
const DynamicModel = require("../models/OldAttandance");
const OldPharmasist = require("../models/OldPharmasist");

// Multer setup
const storage = multer.memoryStorage();
const upload = multer({ storage });




router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Excel file required" });
return
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    let recordsProcessed = 0;

    for (let row of rows) {



      const mobileNumber = row.Mobile ? row.Mobile.toString() : null;
      if (!mobileNumber) continue;

      const user = await User.findOne({ contactNumber: mobileNumber });
      if (!user || !user.Store) continue;

    
  for (let day = 1; day <= 30; day++) {
        const dateKey = `${day.toString().padStart(2, '0')} Sep`;
        const status = row[dateKey];
        if (!status || status === "A") continue;
 
        const attendanceDate = new Date(`2025-09-${day.toString().padStart(2, '0')}`);

        // Default timings
        const checkInTime = new Date(attendanceDate);
        checkInTime.setHours(9, 0, 0, 0);

        const checkOutTime = new Date(attendanceDate);
        checkOutTime.setHours(18, 30, 0, 0);

        const halfDayCheckOutTime = new Date(attendanceDate);
        halfDayCheckOutTime.setHours(13, 30, 0, 0);

        let attendanceData = {
          userId: user._id,
          date: attendanceDate,
          status: "pending",
          hoursWorked: 0,
          isApproved: false,
          checkOutStore: user.Store,
          checkInStore: user.Store,
          checkOutImage: '2025/09/04/1756979389717-534540254.png',
          checkInImage: '2025/09/04/1756979389717-534540254.png',
          location: `${user.Store} Location`,
          checkInLocation: `${user.Store} Location`,
          checkOutLocation: `${user.Store} Location`,
          checkInFD: false,
          checkOutFD: false
        };
 
        switch (status) {
          case "P":
            attendanceData.status = "present";
            attendanceData.hoursWorked = 8.5;
            attendanceData.isApproved = true;
            attendanceData.checkInTime = checkInTime;
            attendanceData.checkOutTime = checkOutTime;
            attendanceData.remarks = "Full day attendance imported from Excel";
            break;

          case "HL":
            attendanceData.status = "present";
            attendanceData.hoursWorked = 4.2;
            attendanceData.isApproved = true;
            attendanceData.checkInTime = checkInTime;
            attendanceData.checkOutTime = halfDayCheckOutTime;
            attendanceData.remarks = "Half day attendance imported from Excel";
            break;

          case "CL":
          case "ML":
          case "CO":
            attendanceData.status = "approved";
            attendanceData.leaveType = status === "CL" ? "Casual Leave" : 
                                       status === "ML" ? "Sick Leave" : "Personal Leave";
            attendanceData.isApproved = true;
            attendanceData.approvedBy = '68a07fccb693d3c00421ade5';
            attendanceData.remarks = `${attendanceData.leaveType} imported from Excel`;
            delete attendanceData.checkInTime;
            delete attendanceData.checkOutTime;
            delete attendanceData.checkInImage;
            delete attendanceData.checkOutImage;
            break;

          case "WO":
            continue;

          default:
            continue;
        }

        // ✅ One-by-One Upsert
        const result = await Attendance.updateOne(
          { userId: user._id, date: attendanceDate },
          { $setOnInsert: attendanceData },
          { upsert: true }
        );

        if (result.upsertedCount > 0) {
          console.log(recordsProcessed)
          recordsProcessed++;
        }
      }

    }

    res.json({
      message: "Attendance data migrated successfully",
      recordsProcessed
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// const DynamicSchema = new mongoose.Schema({}, { strict: false });
// const DynamicModel = mongoose.model("OldEMPDAttandaceDATA", DynamicSchema);



 
router.get("/users-without-old-attendance", async (req, res) => {
  try {
    // Step 1: Get all Mobile numbers that exist in OldEMPDAttandaceDATA
    const oldRecords = await DynamicModel.find({}, { Mobile: 1, _id: 0 });
    const oldMobiles = oldRecords.map(r => r.Mobile.toString());

    // Step 2: Find users who have a Store but their Mobile is NOT in old data
    const usersWithoutOld = await User.find({
      Store: { $exists: true, $ne: null },
      contactNumber: { $nin: oldMobiles }
    }).select('firstName lastName email contactNumber')

    res.json({
      message: "Users without old attendance",
      count: usersWithoutOld.length,
      users: usersWithoutOld
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});





// router.post("/", upload.single("file"), async (req, res) => {
//   try {
//     if (!req.file) return res.status(400).json({ message: "Excel file required" });

//     const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
//     const sheetName = workbook.SheetNames[0];
//     const sheet = workbook.Sheets[sheetName];
//     const rows = XLSX.utils.sheet_to_json(sheet);

//     let recordsProcessed = 0;

//     for (let row of rows) {
//       const mobileNumber = row.Mobile ? row.Mobile.toString() : null;
//       if (!mobileNumber) continue;

// function excelDateToJSDate(serial) {
//   // Excel का base (1900 system)
//   let utc_days  = serial - 25569;
//   let utc_value = utc_days * 86400; 
//   let date_info = new Date(utc_value * 1000);

//   // ---- Offset adjust करो ----
//   // आपके case में 8 दिन add करने से सही date मिलती है
//   date_info.setDate(date_info.getDate());

//   return date_info;
// }


//       // Check for duplicate
//       const exists = await OldPharmasist.findOne({ Mobile: mobileNumber });
//       if (exists) continue;

//       // Insert row dynamically
//       const newRecord = new OldPharmasist({...row,
        
//          DOJ: row.DOJ ? excelDateToJSDate(row.DOJ) : null,
        
//         Mobile: row.Mobile.toString()  });
//       await newRecord.save();
//       recordsProcessed++;
//     }

//     res.json({
//       message: "Excel data migrated successfully",
//       recordsProcessed
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: err.message });
//   }
// });










module.exports = router;
