export default {
  getMesshoDataReturt: (req, res) => {},
};




// router.get("/send-like-excel", async (req, res) => {




 







//   try {
//     // 1. Get all attendance with date range (current month)
//     const currentDate = new Date();
//     const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
//     const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

 






// let attendanceData = await Attendance.find({
//   date: {
//     $gte: firstDayOfMonth,
//     $lte: lastDayOfMonth,
//   },
// })
//   .populate("userId", "firstName contactNumber email")
//   .lean();
//  const notFoundEMP=[]
//  const cc=[]
// attendanceData = await Promise.all(
//   attendanceData.map(async (att) => {
//     const mapping = await EmployeeMapping.findOne({ newEmployee: att?.userId?._id }).lean();
//   if(!mapping) {
//      if (!notFoundEMP.includes(att?.userId?._id?.toString())) {
//           notFoundEMP.push(att?.userId?._id?.toString());
//           if(!att?.userId) console.log(att)
//           cc.push(att?.userId);
//           console.log(notFoundEMP.length)
//         } 
//   }  

  
 
//     return {
//       ...att,
//       oldEmployeeId: mapping?.oldEmployeeId || null,
//       oldUserId: mapping?.oldUserId || null,
//     };
//   })
// );


 
 

//     // 2. Group by user with better status handling and counters
//     const grouped = {};
//     const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
//       "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

//     attendanceData.forEach((a) => {
//       const userName = a.userId?.firstName || "Unknown";
//       const email = a.userId?.email || "no-email";
//       const uniqueKey = `${userName} (${email})`;

//       const dateObj = new Date(a.date);
//       const date = dateObj.getDate();
//       const month = monthNames[dateObj.getMonth()];
//       const formattedDate = `${date} ${month}`;

//       let status = "A";

//       // Handle different statuses
//       if (a.status === "present") {
//         if (a.hoursWorked && a.hoursWorked < 8.5) {
//           status = "HD";
//         } else { 
//           if(!a.isApproved){
//  status = "A";
//           }else{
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

//       if (!grouped[uniqueKey]) {
//         grouped[uniqueKey] = {
//           userName,
//           email,
//           days: {},
//           totals: {
//             present: 0,
//             absent: 0,
//             halfDay: 0,
//             leave: 0,
//             casualLeave: 0,
//             sickLeave: 0,
//             personalLeave: 0
//           }
//         };
//       }
      
//       grouped[uniqueKey].days[formattedDate] = status;
      
//       // Update totals
//       if (status === "P") grouped[uniqueKey].totals.present++;
//       else if (status === "A") grouped[uniqueKey].totals.absent++;
//       else if (status === "HD") grouped[uniqueKey].totals.halfDay++;
//       else if (["CL", "SL", "PL", "L"].includes(status)) {
//         grouped[uniqueKey].totals.leave++;
//         if (status === "CL") grouped[uniqueKey].totals.casualLeave++;
//         else if (status === "SL") grouped[uniqueKey].totals.sickLeave++;
//         else if (status === "PL") grouped[uniqueKey].totals.personalLeave++;
//       }
//     });

//     // 3. Setup workbook
//     const workbook = new ExcelJS.Workbook();
//     const sheet = workbook.addWorksheet("Attendance Report");

//     // 4. Generate all dates for the current month with formatted headers
//     const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
//     const dateHeaders = [];
    
//     for (let day = 1; day <= daysInMonth; day++) {
//       const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
//       const monthName = monthNames[dateObj.getMonth()];
//       dateHeaders.push(`${day} ${monthName}`);
//     }
 
//     // 5. Create columns with formatted date headers and totals columns
//     const columns = [
//       { header: "Employee Name", key: "employeeName", width: 20 },
//       { header: "Email", key: "email", width: 25 }
//     ];

//     // Add date columns
//     dateHeaders.forEach((dateHeader, index) => {
//       columns.push({ 
//         header: dateHeader, 
//         key: `day${index + 1}`, 
//         width: 10 
//       });
//     });

//     // Add totals columns
//     columns.push(
//       { header: "Total Present", key: "totalPresent", width: 12 },
//       { header: "Total Absent", key: "totalAbsent", width: 12 },
//       { header: "Total Half Day", key: "totalHalfDay", width: 12 },
//       { header: "Total Leave", key: "totalLeave", width: 12 },
//       { header: "Casual Leave", key: "casualLeave", width: 12 },
//       { header: "Sick Leave", key: "sickLeave", width: 12 },
//       { header: "Personal Leave", key: "personalLeave", width: 12 }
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
//         email: userData.email,
//         totalPresent: userData.totals.present,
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
//               fgColor: { argb: 'FF90EE90' } 
//             };
//             break;
//           case 'A':
//             cell.fill = {
//               type: 'pattern',
//               pattern: 'solid',
//               fgColor: { argb: 'FFFFB6C1' } 
//             };
//             break;
//           case 'HD':
//             cell.fill = {
//               type: 'pattern',
//               pattern: 'solid',
//               fgColor: { argb: 'FFFFFFE0' } 
//             };
//             break;
//           case 'CL':
//           case 'SL':
//           case 'PL':
//           case 'L':
//             cell.fill = {
//               type: 'pattern',
//               pattern: 'solid',
//               fgColor: { argb: 'FFADD8E6' }
//             };
//             break;
//         }
//       });

       
//       const totalCells = [
//         'totalPresent', 'totalAbsent', 'totalHalfDay', 'totalLeave',
//         'casualLeave', 'sickLeave', 'personalLeave'
//       ];
      
//       totalCells.forEach(key => {
//         const cell = addedRow.getCell(key);
//         cell.font = { bold: true };
//         cell.fill = {
//           type: 'pattern',
//           pattern: 'solid',
//           fgColor: { argb: 'FFF0F0F0' }  
//         };
//       });
//     });

     
//     const legendSheet = workbook.addWorksheet("Legend");
//     legendSheet.columns = [
//       { header: 'Status', key: 'status', width: 15 },
//       { header: 'Description', key: 'description', width: 30 }
//     ];

//     const legendData = [
//       { status: 'P', description: 'Present' },
//       { status: 'A', description: 'Absent' },
//       { status: 'HD', description: 'Half Day' },
//       { status: 'CL', description: 'Casual Leave' },
//       { status: 'SL', description: 'Sick Leave' },
//       { status: 'PL', description: 'Personal Leave' },
//       { status: 'L', description: 'Other Leave' }
//     ];

//     legendData.forEach(item => {
//       legendSheet.addRow(item);
//     });

     
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=Attendance_Report_${monthNames[currentDate.getMonth()]}_${currentDate.getFullYear()}.xlsx`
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

