 


const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const ExcelJS = require("exceljs");
const Attendance = require("../../models/Attendance");
const User = require("../../models/User");
const OldEMPDAttandaceDATA = require("../../models/OldAttandance");
const CompOff = require("../../models/CompOff");
const createMonthlyCompOffs = require("../../helper/createMonthlyCompOffs");
const createMonthlyCompOffsDaily = require("../../helper/createMonthlyCompOffs");
 


// router.get("/send-like-excel", async (req, res) => {
//   // await  createMonthlyCompOffsDaily()
 
//   try {
//     // 1. Get all attendance with date range (current month)
//     const currentDate = new Date( );

//     const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
//     const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

//     // Get current month details
//     const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
//     const currentMonthName = monthNames[currentDate.getMonth()];
//     const daysInMonth = lastDayOfMonth.getDate();

//     // Get new attendance data
//     let attendanceData = await Attendance.find({
//       // userId:new mongoose.Types.ObjectId('688305d792fdaf860beb9d3c'),
//       date: {
//         $gte: firstDayOfMonth,
//         $lte: lastDayOfMonth,
//       },
//     })
//     .populate("userId", "firstName Father DOJ lastName empCode storeName manager empId contactNumber email")

//     .lean();

 


//     // Get all users for mobile mapping
//     const allUsers = await User.find(    { 
//       //  _id:new mongoose.Types.ObjectId('688305d792fdaf860beb9d3c'),
//     Store: { $exists: true, $ne: "" }, 
//     isActive: true      
//   } ,'firstName lastName email storeName Father DOJ manager empCode empId contactNumber').lean();
    
//     // Create maps for quick lookup
//     const userByMobile = {};
//     const userById = {};
//     allUsers.forEach(user => {
//       if (user.contactNumber) {
//         userByMobile[user.contactNumber] = user;
//       }
//       userById[user._id.toString()] = user;
//     });

//     // Get old attendance data
//     const oldAttendanceData = await OldEMPDAttandaceDATA.find({}).lean();

//     // Create map for old attendance by mobile number
//     const oldAttendanceByMobile = {};
//     oldAttendanceData.forEach(oldRecord => {
//       if (oldRecord.Mobile) {
//         oldAttendanceByMobile[oldRecord.Mobile] = oldRecord;
//       }
//     });

//     const grouped = {};

//     // STEP 1: First initialize all users with all dates as "A" (Absent)
//     allUsers.forEach(user => {
//       const userName = user.firstName + " " + (user?.lastName || "");
//       const father = user.Father || "-";
//       const DOJ = user.DOJ || "-";
//       const email = user.email || "-";
//       const storeName = user.storeName || "no-storeName";
//       const manager = user.manager || "no-manager";
//       const empId = user.empId || "no-empId";
//       const empCode = user.empCode?.startsWith('E') ? user.empCode : "-";
//       const mob = user.contactNumber || "no-contactNumber";

//       const uniqueKey = `${userName} (${email})`;

//       // Initialize user with all days as "A" (Absent)
//       grouped[uniqueKey] = {
//         userName,
//         father,
//         DOJ,
//         storeName,
//         manager,
//         empId,
//         empCode,
//         mob,
//         days: {},
//         totals: {
//           present: 0,
//           absent: daysInMonth, // Start with all days as absent
//           halfDay: 0,
//           WO: 0,
//           TotalPayDay: 0,
//           leave: 0,
//           casualLeave: 0,
//           sickLeave: 0,
//           personalLeave: 0,
//           paidWOAndAbsent: 0, 
//           actualWO: 0, 
//           paidAbsentAsWO: 0
//         }
//       };

//       // Set all days as "A" initially
//       for (let day = 1; day <= daysInMonth; day++) {
//         const dateKey = `${day} ${currentMonthName}`;
//         grouped[uniqueKey].days[dateKey] = "A";
//       }
//     });

//     // STEP 2: Now process NEW attendance data to overwrite the "A" with actual status
//     attendanceData.forEach((a) => {
//       const user = userById[a.userId?._id?.toString()] || a.userId;
//       const userName = user?.firstName + " " + (user?.lastName || "");
//       const email = user?.email || "-";
//       const uniqueKey = `${userName} (${email})`;

//       if (!grouped[uniqueKey]) return;

//       const dateObj = new Date(a.date);
//       const date = dateObj.getDate();
//       const month = monthNames[dateObj.getMonth()];
//       const formattedDate = `${date} ${month}`;

//       let status = "A";

//       // Handle different statuses from NEW system
//       if (a.status === "present") {
//         if (a.hoursWorked && a.hoursWorked < 8.5) {
//           status = "HD";
//         } else { 
//           if(!a.isApproved){
//             status = "A";
//           } else {
//             status = "P"; 
//           }
//         }
//       } else if (a.status === "approved" && a.leaveType) {
//         switch(a.leaveType) {
//           case "Casual Leave":
//             status = "CL";
//             break;
//           case "Sick Leave":
//             status = "SL";
//             break;
//           case "Personal Leave":
//             status = "PL";
//             break;
//           default:
//             status = "L";  
//         }
//       } else if (a.status === "pending") {
//         status = "PEN";
//       } else if (a.status === "rejected") {
//         status = "REJ";
//       }

//       // Get previous status to adjust totals
//       const previousStatus = grouped[uniqueKey].days[formattedDate];
      
//       // Update the day status
//       grouped[uniqueKey].days[formattedDate] = status;
      
//       // Adjust totals based on status change
//       if (previousStatus === "A") {
//         grouped[uniqueKey].totals.absent--;
//       } else if (previousStatus === "WO") {
//         grouped[uniqueKey].totals.WO--;
//         grouped[uniqueKey].totals.actualWO--;
//       }

//       if (status === "P") {
//         grouped[uniqueKey].totals.present++;
//       } 
//       else if (status === "A") {
//         grouped[uniqueKey].totals.absent++;
//       }
//       else if (status === "HD") {
//         grouped[uniqueKey].totals.halfDay++;
//       } 
//       else if (["CL", "SL", "PL", "L"].includes(status)) {
//         grouped[uniqueKey].totals.leave++;
//         if (status === "CL") grouped[uniqueKey].totals.casualLeave++;
//         else if (status === "SL") grouped[uniqueKey].totals.sickLeave++;
//         else if (status === "PL") grouped[uniqueKey].totals.personalLeave++;
//       }
//       else if (status === "WO") {
//         grouped[uniqueKey].totals.WO++;
//         grouped[uniqueKey].totals.actualWO++;
//       }
//     });

//     // STEP 3: Now fill from OLD system data
//     allUsers.forEach(user => {
//       const userName = user.firstName + " " + (user?.lastName || "");
//       const email = user.email || "-";
//       const mob = user.contactNumber || "no-contactNumber";
//       const uniqueKey = `${userName} (${email})`;

//       if (!grouped[uniqueKey]) return;

//       // Check if we have old attendance data for this user's mobile
//       const oldRecord = oldAttendanceByMobile[mob];
//       if (oldRecord) {
//         for (let day = 1; day <= daysInMonth; day++) {
//           const dateKey = `${day} ${currentMonthName}`;
//           const oldDateKey = `${day.toString().padStart(2, '0')} ${currentMonthName}`;
          
//           const currentStatus = grouped[uniqueKey].days[dateKey];
//           const oldStatus = oldRecord[oldDateKey];
          
//           // Use old data if current is "A" and old has better status
//           if (currentStatus === "A" && oldStatus && oldStatus !== "A") {
            
//             let mappedStatus = "A";
            
//             // Map old status to new status codes
//             switch(oldStatus) {
//               case "P":
//                 mappedStatus = "P";
//                 break;
//               case "HD":
//                 mappedStatus = "HD";
//                 break;
//               case "CL":
//                 mappedStatus = "CL";
//                 break;
//               case "SL":
//                 mappedStatus = "SL";
//                 break;
//               case "PL":
//                 mappedStatus = "PL";
//                 break;
//               case "WO":
//                 mappedStatus = "WO";
//                 break;
//               default:
//                 mappedStatus = oldStatus;
//             }
            
//             // Get previous status to adjust totals
//             const previousStatus = grouped[uniqueKey].days[dateKey];
            
//             // Update the day status
//             grouped[uniqueKey].days[dateKey] = mappedStatus;
            
//             // Adjust totals based on status change
//             if (previousStatus === "A") {
//               grouped[uniqueKey].totals.absent--;
//             }

//             if (mappedStatus === "P") {
//               grouped[uniqueKey].totals.present++;
//             }
//             else if (mappedStatus === "HD") {
//               grouped[uniqueKey].totals.halfDay++;
//             }
//             else if (["CL", "SL", "PL", "L"].includes(mappedStatus)) {
//               grouped[uniqueKey].totals.leave++;
//               if (mappedStatus === "CL") grouped[uniqueKey].totals.casualLeave++;
//               else if (mappedStatus === "SL") grouped[uniqueKey].totals.sickLeave++;
//               else if (mappedStatus === "PL") grouped[uniqueKey].totals.personalLeave++;
//             }
//             else if (mappedStatus === "WO") {
//               grouped[uniqueKey].totals.WO++;
//               grouped[uniqueKey].totals.actualWO++;
//             }
//           }
//         }
//       }
//     });


//     // FINAL TotalPayDay CALCULATION - CORRECTED LOGIC
//     Object.keys(grouped).forEach(async key => {
//       const userData = grouped[key];
    
//       // Calculate how many WO/Absent will be paid (max 4)
//       // First use all actual WO, then use absent to fill remaining up to 4
//       const availableWOSlots = 4 - userData.totals.actualWO;
//       const paidAbsentAsWO = Math.min(userData.totals.absent, availableWOSlots);
//       const paidWOAndAbsent = userData.totals.actualWO + paidAbsentAsWO;
      
//       // Calculate how many leaves will be paid (max 2)
//       const paidLeaves = Math.min(userData.totals.leave, 2);
      
//       // TotalPayDay = Present + (Max 4 from WO/Absent) + (Max 2 from Leaves) + HalfDays
//       userData.totals.TotalPayDay = 
//         userData.totals.present + 
//         paidWOAndAbsent + 
//         paidLeaves +
//         (userData.totals.halfDay * 0.5);







    
 










//       // Store for reference
//       userData.totals.paidWOAndAbsent = paidWOAndAbsent;
//       userData.totals.paidAbsentAsWO = paidAbsentAsWO;
      
//       // WO Column should show: actual WO + paid absent (as WO)
//       userData.totals.WO = userData.totals.actualWO + paidAbsentAsWO;
      
//       // Absent Column should show: remaining absent (after deducting paid absent)
//       userData.totals.absent = userData.totals.absent - paidAbsentAsWO;

//     });


   
//     // REST OF THE CODE FOR EXCEL GENERATION...
//     // [Excel generation code remains the same]

//     // 3. Setup workbook
//     const workbook = new ExcelJS.Workbook();
//     const sheet = workbook.addWorksheet("Attendance Report");

//     // 4. Generate all dates for the current month with formatted headers
//     const dateHeaders = [];
//     for (let day = 1; day <= daysInMonth; day++) {
//       dateHeaders.push(`${day} ${currentMonthName}`);
//     }

//     // 5. Create columns
//     const columns = [
//       { header: "Employee Name", key: "employeeName", width: 20 },
//       { header: "DOJ", key: "DOJ", width: 25 },
//       { header: "father", key: "father", width: 25 },
//       { header: "StoreName", key: "storeName", width: 25 },
//       { header: "Manager", key: "manager", width: 25 },
//       { header: "EmpId", key: "empId", width: 25 },
//       { header: "empCode", key: "empCode", width: 25 },
//       { header: "Mobile", key: "mob", width: 25 }
//     ];

//     // Add date columns
//     dateHeaders.forEach((dateHeader, index) => {
//       columns.push({ 
//         header: dateHeader, 
//         key: `day${index + 1}`, 
//         width: 8 
//       });
//     });

//     // Add totals columns
//     columns.push(
//       { header: "Present", key: "totalPresent", width: 8 },
//       { header: "TotalPayDay", key: "TotalPayDay", width: 8 },
//       { header: "WO", key: "WO", width: 8 },
//       { header: "Absent", key: "totalAbsent", width: 8 },
//       { header: "Half Day", key: "totalHalfDay", width: 8 },
//       { header: "Leave", key: "totalLeave", width: 8 },
//       { header: "CL", key: "casualLeave", width: 6 },
//       { header: "SL", key: "sickLeave", width: 6 },
//       { header: "PL", key: "personalLeave", width: 6 }
//     );

//     sheet.columns = columns;

//     // 6. Style header row
//     const headerRow = sheet.getRow(1);
//     headerRow.font = { bold: true };
//     headerRow.fill = {
//       type: 'pattern',
//       pattern: 'solid',
//       fgColor: { argb: 'FFE6E6FA' }
//     };
//     headerRow.alignment = { horizontal: 'center' };
  
//     // 7. Add data rows
//     Object.keys(grouped).forEach((key) => {
//       const userData = grouped[key];
//       const row = {
//         employeeName: userData.userName,
//         father: userData.father, 
//         DOJ: userData.DOJ, 
//         storeName: userData.storeName,
//         manager: userData.manager,
//         empId: userData.empId,
//         empCode: userData.empCode,
//         mob: userData.mob,
//         totalPresent: userData.totals.present,
//         TotalPayDay: userData.totals.TotalPayDay,
//         WO: userData.totals.WO,
//         totalAbsent: userData.totals.absent, 
//         totalHalfDay: userData.totals.halfDay,
//         totalLeave: userData.totals.leave,
//         casualLeave: userData.totals.casualLeave,
//         sickLeave: userData.totals.sickLeave,
//         personalLeave: userData.totals.personalLeave
//       };
 
//       // Add day-wise status
//       dateHeaders.forEach((dateHeader, index) => {
//         row[`day${index + 1}`] = userData.days[dateHeader] || "A";
//       });

//       const addedRow = sheet.addRow(row); 
      
//       // Apply conditional formatting to day cells
//       dateHeaders.forEach((dateHeader, index) => {
//         const cell = addedRow.getCell(`day${index + 1}`);
//         const status = userData.days[dateHeader] || "A";
        
//         // Color coding based on status
//         switch(status) {
//           case 'P':
//             cell.fill = {
//               type: 'pattern',
//               pattern: 'solid',
//               fgColor: { argb: 'FF90EE90' } // Light Green
//             };
//             break;
//           case 'A':
//             cell.fill = {
//               type: 'pattern',
//               pattern: 'solid',
//               fgColor: { argb: 'FFFFB6C1' } // Light Red
//             };
//             break;
//           case 'HD':
//             cell.fill = {
//               type: 'pattern',
//               pattern: 'solid',
//               fgColor: { argb: 'FFFFFFE0' } // Light Yellow
//             };
//             break;
//           case 'CL':
//           case 'SL':
//           case 'PL':
//           case 'L':
//             cell.fill = {
//               type: 'pattern',
//               pattern: 'solid',
//               fgColor: { argb: 'FFADD8E6' } // Light Blue
//             };
//             break;
//           case 'WO':
//             cell.fill = {
//               type: 'pattern',
//               pattern: 'solid',
//               fgColor: { argb: 'FFD3D3D3' } // Light Gray
//             };
//             break;
//         }
//       });

//       // Style totals cells
//       const totalCells = [
//         'totalPresent', 'TotalPayDay', 'WO',   'totalAbsent', 'totalHalfDay', 'totalLeave',
//         'casualLeave', 'sickLeave', 'personalLeave'
//       ];
      
//       totalCells.forEach(key => {
//         const cell = addedRow.getCell(key);
//         cell.font = { bold: true };
//         cell.alignment = { horizontal: 'center' };
//       });
//     });

//     // 8. Add legend sheet
//     const legendSheet = workbook.addWorksheet("Legend");
//     legendSheet.columns = [
//       { header: 'Status', key: 'status', width: 10 },
//       { header: 'Description', key: 'description', width: 25 }
//     ];

//     const legendData = [
//       { status: 'P', description: 'Present' },
//       { status: 'A', description: 'Absent' },
//       { status: 'HD', description: 'Half Day' },
//       { status: 'CL', description: 'Casual Leave' },
//       { status: 'SL', description: 'Sick Leave' },
//       { status: 'PL', description: 'Personal Leave' },
//       { status: 'L', description: 'Other Leave' },
//       { status: 'WO', description: 'Week Off' },
//       { status: 'PEN', description: 'Pending' }
//     ];

//     legendData.forEach(item => {
//       legendSheet.addRow(item);
//     });

//     // 9. Send the file
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=Attendance_Report_${currentMonthName}_${currentDate.getFullYear()}.xlsx`
//     );
//     res.setHeader(
//       "Content-Type",
//       "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
//     );

//     await workbook.xlsx.write(res);
//     res.end();

//   } catch (err) {
//     console.error("Error generating attendance report:", err);
//     res.status(500).json({ error: "Failed to generate report" });
//   }
// });



const moment = require("moment-timezone");


 router.get("/send-like-excel", async (req, res) => {
  try {
    const currentDate = moment.tz("Asia/Kolkata");
    
    // 1. Find active users with store
    const users = await User.find({ 
      isActive: true,
      Store: { $exists: true, $ne: "" } 
    }).lean();

    // 2. Define 3 dates (1st, 2nd, 3rd October)
    const oct1 = moment.tz("2025-10-01", "Asia/Kolkata").toDate();
    const oct2 = moment.tz("2025-10-02", "Asia/Kolkata").toDate();
    const oct3 = moment.tz("2025-10-03", "Asia/Kolkata").toDate();
    const targetDates = [oct1, oct2, oct3];

    for (const user of users) {
      // 3. Find user's attendance for these 3 dates
      const userAttendance = await Attendance.find({
        userId: user._id,
        date: { $in: targetDates }
      }).lean();

      // 4. Find absent dates (jis din entry nahi mili ya leave hai)
      const absentDates = [];
      
      for (const date of targetDates) {
        const attendanceOnDate = userAttendance.find(att => 
          moment(att.date).isSame(date, 'day')
        );
        
        // Agar entry nahi mili YA mili hai par leave/absent hai
        if (!attendanceOnDate || 
            attendanceOnDate.status === "absent" ||
            (attendanceOnDate.leaveType && attendanceOnDate.isApproved)) {
          absentDates.push(date);
        }
      }

      // 5. Agar koi absent date hai to CompOff update karo
      if (absentDates.length > 0) {
        // Find or create CompOff
        let compOff = await CompOff.findOne({
          userId: user._id,
          year: 2025,
          month: 10
        });

     

        // Add absent dates to usedLeaves (duplicate check ke saath)
        for (const date of absentDates) {
          const alreadyExists = compOff.usedLeaves.some(used => 
            moment(used.date).isSame(date, 'day')
          );
          
          if (!alreadyExists) {
            compOff.usedLeaves.push({ date: date });
            console.log(`Added absent date for ${user.firstName}: ${moment(date).format('DD-MM-YYYY')}`);
          }
        }

        await compOff.save();
      }
    }

    return res.json({ 
      success: true,
      message: "CompOff updated for absent days (1st-3rd Oct)"
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Something went wrong" });
  }
});










module.exports = router;

